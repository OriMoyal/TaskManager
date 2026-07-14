import {
  getFirestore,
  collection,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  doc,
  query,
  where,
  writeBatch,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getFunctions, httpsCallable } from "firebase/functions";
import app from "../config/firebase";
import type { User, UserDocument } from "../types/User";
import { isBootstrapAdminEmail } from "../config/adminBootstrap";
import {
  normalizeDislikes,
  normalizeLikes,
  normalizeSavedByUsers,
  resolveOwnerId,
} from "../utils/taskReactions";

const db = getFirestore(app);
const usersCollection = collection(db, "users");
const BATCH_LIMIT = 450;

function mapUserDoc(id: string, data: Record<string, unknown>): User {
  const firstName = typeof data.firstName === "string" ? data.firstName : "";
  const lastName = typeof data.lastName === "string" ? data.lastName : "";
  const email = String(data.email ?? "");
  const displayName =
    typeof data.displayName === "string" && data.displayName.trim()
      ? data.displayName
      : `${firstName} ${lastName}`.trim() || email;

  return {
    id,
    email,
    displayName,
    role: (data.role as User["role"]) ?? "user",
    blocked: data.blocked === true,
    firstName: firstName || undefined,
    lastName: lastName || undefined,
    phone: typeof data.phone === "string" ? data.phone : undefined,
    address: typeof data.address === "string" ? data.address : undefined,
  };
}

export async function getUserById(id: string): Promise<User | null> {
  try {
    const snapshot = await getDoc(doc(db, "users", id));
    if (!snapshot.exists()) return null;
    return mapUserDoc(snapshot.id, snapshot.data() as Record<string, unknown>);
  } catch (error) {
    console.error("Error getting user:", error);
    throw error;
  }
}

export async function createUserDocument(
  user: UserDocument & { id: string },
): Promise<User> {
  try {
    const { id, ...userData } = user;
    const userDocRef = doc(usersCollection, id);
    await setDoc(userDocRef, userData);
    return mapUserDoc(id, userData);
  } catch (error) {
    console.error("Error creating user:", error);
    throw error;
  }
}

export async function ensureUserDocument(
  id: string,
  email: string,
  profile: Partial<UserDocument> = {},
): Promise<User> {
  const existing = await getUserById(id);
  if (existing) return existing;

  return createUserDocument({
    id,
    email,
    displayName: profile.displayName ?? email,
    role: "user",
    blocked: false,
    ...profile,
  });
}

export async function getAllUsers(): Promise<User[]> {
  const snapshot = await getDocs(usersCollection);
  return snapshot.docs.map((docSnap) =>
    mapUserDoc(docSnap.id, docSnap.data() as Record<string, unknown>),
  );
}

export async function setUserBlocked(
  userId: string,
  blocked: boolean,
): Promise<void> {
  await updateDoc(doc(db, "users", userId), { blocked });
}

export async function promoteBootstrapAdmin(user: User): Promise<User> {
  if (user.role === "admin" || !isBootstrapAdminEmail(user.email)) {
    return user;
  }

  await updateDoc(doc(db, "users", user.id), { role: "admin" });
  return { ...user, role: "admin" };
}

async function commitBatches(
  operations: Array<(batch: ReturnType<typeof writeBatch>) => void>,
): Promise<void> {
  for (let i = 0; i < operations.length; i += BATCH_LIMIT) {
    const batch = writeBatch(db);
    const chunk = operations.slice(i, i + BATCH_LIMIT);
    chunk.forEach((apply) => apply(batch));
    await batch.commit();
  }
}

export type DeleteUserResult = {
  authDeleted: boolean;
};

/**
 * Permanently deletes a user and all of their Firestore data
 * (boards, columns, tasks, reactions, contact messages, profile).
 * Also attempts to delete their Firebase Auth account via Cloud Function.
 */
export async function deleteUserCompletely(
  userId: string,
): Promise<DeleteUserResult> {
  const currentUid = getAuth(app).currentUser?.uid;
  if (!currentUid) {
    throw new Error("Unauthorized: user must be authenticated");
  }
  if (currentUid === userId) {
    throw new Error("You cannot delete your own account");
  }

  const [boardsSnap, columnsSnap, tasksSnap, messagesSnap] = await Promise.all([
    getDocs(collection(db, "boards")),
    getDocs(collection(db, "columns")),
    getDocs(collection(db, "tasks")),
    getDocs(
      query(collection(db, "contactMessages"), where("userId", "==", userId)),
    ),
  ]);

  const ownedBoardIds = new Set(
    boardsSnap.docs
      .filter((snap) => {
        const data = snap.data() as Record<string, unknown>;
        return (
          resolveOwnerId(
            data.createdByUserId as string | undefined,
            data.userId as string | undefined,
          ) === userId
        );
      })
      .map((snap) => snap.id),
  );

  const columnsOnOwnedBoards = columnsSnap.docs.filter((snap) =>
    ownedBoardIds.has(String(snap.data().boardId ?? "")),
  );

  const ownedColumns = columnsSnap.docs.filter((snap) => {
    const data = snap.data() as Record<string, unknown>;
    return (
      resolveOwnerId(
        data.createdByUserId as string | undefined,
        data.userId as string | undefined,
      ) === userId
    );
  });

  const columnIdsToDelete = new Set([
    ...columnsOnOwnedBoards.map((snap) => snap.id),
    ...ownedColumns.map((snap) => snap.id),
  ]);

  const taskDocsToDelete = tasksSnap.docs.filter((snap) => {
    const data = snap.data() as Record<string, unknown>;
    const ownerId = resolveOwnerId(
      data.createdByUserId as string | undefined,
      data.userId as string | undefined,
    );
    const columnId = String(data.columnId ?? data.column ?? "");
    return ownerId === userId || columnIdsToDelete.has(columnId);
  });

  const taskIdsToDelete = new Set(taskDocsToDelete.map((snap) => snap.id));

  const operations: Array<(batch: ReturnType<typeof writeBatch>) => void> = [];

  for (const snap of tasksSnap.docs) {
    if (taskIdsToDelete.has(snap.id)) {
      operations.push((batch) => batch.delete(snap.ref));
      continue;
    }

    const data = snap.data() as Record<string, unknown>;
    const likes = normalizeLikes(data.likes);
    const dislikes = normalizeDislikes(data.dislikes);
    const savedByUsers = normalizeSavedByUsers(data.savedByUsers);
    const assignedUserId =
      data.assignedUserId === null ||
      data.assignedUserId === undefined ||
      data.assignedUserId === ""
        ? null
        : String(data.assignedUserId);

    const nextLikes = likes.filter((id) => id !== userId);
    const nextDislikes = dislikes.filter((id) => id !== userId);
    const nextSaved = savedByUsers.filter((id) => id !== userId);
    const nextAssigned = assignedUserId === userId ? null : assignedUserId;

    const needsUpdate =
      nextLikes.length !== likes.length ||
      nextDislikes.length !== dislikes.length ||
      nextSaved.length !== savedByUsers.length ||
      nextAssigned !== assignedUserId;

    if (needsUpdate) {
      operations.push((batch) =>
        batch.update(snap.ref, {
          likes: nextLikes,
          dislikes: nextDislikes,
          savedByUsers: nextSaved,
          assignedUserId: nextAssigned,
        }),
      );
    }
  }

  for (const columnId of columnIdsToDelete) {
    operations.push((batch) =>
      batch.delete(doc(db, "columns", columnId)),
    );
  }

  for (const boardId of ownedBoardIds) {
    operations.push((batch) => batch.delete(doc(db, "boards", boardId)));
  }

  for (const snap of messagesSnap.docs) {
    operations.push((batch) => batch.delete(snap.ref));
  }

  operations.push((batch) => batch.delete(doc(db, "users", userId)));

  await commitBatches(operations);

  try {
    const functions = getFunctions(app, "me-west1");
    const deleteAuthUser = httpsCallable<{ userId: string }, { success: boolean }>(
      functions,
      "adminDeleteAuthUser",
    );
    await deleteAuthUser({ userId });
    return { authDeleted: true };
  } catch (error) {
    console.warn(
      "Firestore data deleted, but Auth account delete failed:",
      error,
    );
    return { authDeleted: false };
  }
}
