import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import app from "../config/firebase";
import type { Column, ColumnDocument } from "../types/Column";

const db = getFirestore(app);
const columnsCollectionName = "columns";
const columnsCollection = collection(db, columnsCollectionName);

function mapColumnDoc(id: string, data: ColumnDocument): Column {
  return { id, ...data };
}

export const addColumn = async (column: ColumnDocument): Promise<string> => {
  try {
    const docRef = await addDoc(columnsCollection, column);
    return docRef.id;
  } catch (error) {
    console.error("Error adding column:", error);
    throw error;
  }
};

export const getColumns = async (): Promise<Column[]> => {
  try {
    const querySnapshot = await getDocs(columnsCollection);
    return querySnapshot.docs
      .map((docSnap) =>
        mapColumnDoc(docSnap.id, docSnap.data() as ColumnDocument),
      )
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    console.error("Error getting columns:", error);
    throw error;
  }
};

export const updateColumn = async (
  id: string,
  updatedData: Partial<ColumnDocument>,
): Promise<void> => {
  try {
    const columnDocRef = doc(db, columnsCollectionName, id);
    await updateDoc(columnDocRef, updatedData);
  } catch (error) {
    console.error("Error updating column:", error);
    throw error;
  }
};

export const deleteColumn = async (id: string): Promise<void> => {
  try {
    const columnDocRef = doc(db, columnsCollectionName, id);
    await deleteDoc(columnDocRef);
  } catch (error) {
    console.error("Error deleting column:", error);
    throw error;
  }
};
