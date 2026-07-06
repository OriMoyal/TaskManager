import { getFirestore, doc, getDoc, updateDoc } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import app from "../config/firebase";
import {
  computeReactionUpdate,
  normalizeDislikes,
  normalizeLikes,
  normalizeSavedByUsers,
  type ReactionType,
} from "../utils/taskReactions";

const db = getFirestore(app);

function assertAuthenticatedUser(expectedUserId: string): void {
  const currentUserId = getAuth(app).currentUser?.uid;
  if (!currentUserId || currentUserId !== expectedUserId) {
    throw new Error("Unauthorized: user must be authenticated");
  }
}

export async function toggleTaskSaved(
  taskId: string,
  userId: string,
): Promise<string[]> {
  assertAuthenticatedUser(userId);

  const taskRef = doc(db, "tasks", taskId);
  const taskSnap = await getDoc(taskRef);

  if (!taskSnap.exists()) {
    throw new Error("Task not found");
  }

  const savedByUsers = normalizeSavedByUsers(taskSnap.data().savedByUsers);
  const nextSavedByUsers = savedByUsers.includes(userId)
    ? savedByUsers.filter((id) => id !== userId)
    : [...savedByUsers, userId];

  await updateDoc(taskRef, { savedByUsers: nextSavedByUsers });
  return nextSavedByUsers;
}

export async function toggleTaskReaction(
  taskId: string,
  userId: string,
  action: ReactionType,
): Promise<{ likes: string[]; dislikes: string[] }> {
  assertAuthenticatedUser(userId);

  const taskRef = doc(db, "tasks", taskId);
  const taskSnap = await getDoc(taskRef);

  if (!taskSnap.exists()) {
    throw new Error("Task not found");
  }

  const data = taskSnap.data();
  const currentTask = {
    likes: normalizeLikes(data.likes),
    dislikes: normalizeDislikes(data.dislikes),
  };
  const next = computeReactionUpdate(currentTask, userId, action);

  await updateDoc(taskRef, next);
  return next;
}
