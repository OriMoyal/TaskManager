import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  getDoc,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import app from "../config/firebase";
import type { Board, BoardDocument } from "../types/Board";
import { resolveOwnerId } from "../utils/taskReactions";

const db = getFirestore(app);
const boardsCollectionName = "boards";
const boardsCollection = collection(db, boardsCollectionName);

function getCurrentUserId(): string {
  const uid = getAuth(app).currentUser?.uid;
  if (!uid) {
    throw new Error("Unauthorized: user must be authenticated");
  }
  return uid;
}

function mapBoardDoc(id: string, data: Record<string, unknown>): Board {
  return {
    id,
    title: String(data.title ?? ""),
    createdByUserId: resolveOwnerId(
      data.createdByUserId as string | undefined,
      data.userId as string | undefined,
    ),
  };
}

export const addBoard = async (title: string): Promise<string> => {
  const board: BoardDocument = {
    title,
    createdByUserId: getCurrentUserId(),
  };
  const docRef = await addDoc(boardsCollection, board);
  return docRef.id;
};

export const getBoards = async (): Promise<Board[]> => {
  const querySnapshot = await getDocs(boardsCollection);
  return querySnapshot.docs.map((docSnap) =>
    mapBoardDoc(docSnap.id, docSnap.data() as Record<string, unknown>),
  );
};

export const getBoardById = async (id: string): Promise<Board | null> => {
  const docSnap = await getDoc(doc(db, boardsCollectionName, id));
  if (!docSnap.exists()) return null;
  return mapBoardDoc(docSnap.id, docSnap.data() as Record<string, unknown>);
};

export const updateBoard = async (
  id: string,
  updatedData: Partial<Pick<BoardDocument, "title">>,
): Promise<void> => {
  await updateDoc(doc(db, boardsCollectionName, id), updatedData);
};

export const deleteBoard = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, boardsCollectionName, id));
};
