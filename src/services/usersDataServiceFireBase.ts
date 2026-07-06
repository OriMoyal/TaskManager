import {
  getFirestore,
  collection,
  setDoc,
  getDoc,
  doc,
} from "firebase/firestore";
import app from "../config/firebase";
import type { User, UserDocument } from "../types/User";

const db = getFirestore(app);
const usersCollection = collection(db, "users");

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
    ...profile,
  });
}
