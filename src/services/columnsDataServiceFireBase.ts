import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import app from "../config/firebase";
import type { Column, ColumnDocument } from "../types/Column";
import { resolveOwnerId } from "../utils/taskReactions";

const db = getFirestore(app);
const columnsCollectionName = "columns";
const columnsCollection = collection(db, columnsCollectionName);

function getCurrentUserId(): string {
  const uid = getAuth(app).currentUser?.uid;
  if (!uid) {
    throw new Error("Unauthorized: user must be authenticated");
  }
  return uid;
}

function mapColumnDoc(id: string, data: Record<string, unknown>): Column {
  return {
    id,
    title: String(data.title ?? ""),
    order: Number(data.order ?? 0),
    boardId: String(data.boardId ?? ""),
    createdByUserId: resolveOwnerId(
      data.createdByUserId as string | undefined,
      data.userId as string | undefined,
    ),
  };
}

export const addColumn = async (
  column: Omit<ColumnDocument, "createdByUserId">,
): Promise<string> => {
  const columnData: ColumnDocument = {
    ...column,
    createdByUserId: getCurrentUserId(),
  };
  const docRef = await addDoc(columnsCollection, columnData);
  return docRef.id;
};

export const getColumns = async (): Promise<Column[]> => {
  const querySnapshot = await getDocs(columnsCollection);
  return querySnapshot.docs
    .map((docSnap) =>
      mapColumnDoc(docSnap.id, docSnap.data() as Record<string, unknown>),
    )
    .sort((a, b) => a.order - b.order);
};

export const getColumnsByBoardId = async (
  boardId: string,
): Promise<Column[]> => {
  const q = query(columnsCollection, where("boardId", "==", boardId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs
    .map((docSnap) =>
      mapColumnDoc(docSnap.id, docSnap.data() as Record<string, unknown>),
    )
    .sort((a, b) => a.order - b.order);
};

export const updateColumn = async (
  id: string,
  updatedData: Partial<Pick<ColumnDocument, "title" | "order">>,
): Promise<void> => {
  await updateDoc(doc(db, columnsCollectionName, id), updatedData);
};

export const deleteColumn = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, columnsCollectionName, id));
};
