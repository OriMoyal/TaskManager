import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import app from "../config/firebase";
import type { ContactMessageDocument } from "../types/ContactMessage";

const db = getFirestore(app);
const contactMessagesCollection = collection(db, "contactMessages");

function assertAuthenticated(): string {
  const userId = getAuth(app).currentUser?.uid;
  if (!userId) {
    throw new Error("Unauthorized: user must be authenticated");
  }
  return userId;
}

export async function addContactMessage(
  userName: string,
  messageText: string,
): Promise<string> {
  const userId = assertAuthenticated();
  const contactMessage: ContactMessageDocument = {
    userId,
    userName,
    message: messageText,
    sendAt: serverTimestamp(),
  };
  const docRef = await addDoc(contactMessagesCollection, contactMessage);
  return docRef.id;
}
