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

function mapUserDoc(uid: string, data: UserDocument): User {
  return { uid, ...data };
}

export async function getUserByUid(uid: string): Promise<User | null> {
  try {
    const snapshot = await getDoc(doc(db, "users", uid));
    if (!snapshot.exists()) return null;
    return mapUserDoc(snapshot.id, snapshot.data() as UserDocument);
  } catch (error) {
    console.error("Error getting user:", error);
    throw error;
  }
}

export async function createUserDocument(
  user: UserDocument,
): Promise<User> {
  try {
    const userDocRef = doc(usersCollection, user.uid);
    await setDoc(userDocRef, user);
    return mapUserDoc(user.uid, user);
  } catch (error) {
    console.error("Error creating user:", error);
    throw error;
  }
}

export async function ensureUserDocument(
  uid: string,
  email: string,
  profile: Partial<UserDocument> = {},
): Promise<User> {
  const existing = await getUserByUid(uid);
  if (existing) return existing;

  return createUserDocument({
    uid,
    email,
    role: "user",
    ...profile,
  });
}
