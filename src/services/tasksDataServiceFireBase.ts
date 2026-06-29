import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  getDoc,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import app from "../config/firebase";
import type { Task } from "../types/Task";
import { getLikesForTask } from "./taskLikesServiceFireBase";

const db = getFirestore(app);
const tasksCollectionName = "tasks";
const tasksCollection = collection(db, tasksCollectionName);

function assertAuthenticated(): string {
  const uid = getAuth(app).currentUser?.uid;
  if (!uid) {
    throw new Error("Unauthorized: user must be authenticated");
  }
  return uid;
}

function toDate(
  value: Date | { seconds: number; nanoseconds: number } | Timestamp | undefined,
): Date {
  if (!value) return new Date();
  if (value instanceof Date) return value;
  if (value instanceof Timestamp) return value.toDate();
  if (typeof value === "object" && "seconds" in value) {
    return new Date(value.seconds * 1000);
  }
  return new Date();
}

async function mapDocToTask(id: string, data: Record<string, unknown>): Promise<Task> {
  return {
    id,
    title: String(data.title ?? ""),
    description: String(data.description ?? ""),
    userId: String(data.userId ?? ""),
    createdAt: toDate(
      data.createdAt as Date | { seconds: number; nanoseconds: number },
    ),
    likes: await getLikesForTask(id),
    column: String(data.column ?? ""),
    status: (data.status as Task["status"]) ?? "pending",
    dueDate: toDate(
      data.dueDate as Date | { seconds: number; nanoseconds: number },
    ),
    priority: (data.priority as Task["priority"]) ?? "medium",
  };
}

export const addTask = async (
  task: Omit<Task, "id" | "createdAt" | "likes">,
): Promise<string> => {
  assertAuthenticated();

  try {
    const taskData = {
      title: task.title,
      description: task.description,
      userId: task.userId,
      column: task.column,
      status: task.status,
      dueDate: task.dueDate,
      priority: task.priority,
      createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(tasksCollection, taskData);
    return docRef.id;
  } catch (error) {
    console.error("Error adding task:", error);
    throw error;
  }
};

export const getTasks = async (): Promise<Task[]> => {
  try {
    const querySnapshot = await getDocs(tasksCollection);
    return Promise.all(
      querySnapshot.docs.map((docSnap) =>
        mapDocToTask(docSnap.id, docSnap.data() as Record<string, unknown>),
      ),
    );
  } catch (error) {
    console.error("Error getting tasks:", error);
    throw error;
  }
};

export const updateTask = async (
  id: string,
  updatedData: Partial<Omit<Task, "id" | "likes" | "createdAt">>,
): Promise<void> => {
  assertAuthenticated();

  try {
    const taskDocRef = doc(db, tasksCollectionName, id);
    await updateDoc(taskDocRef, updatedData);
  } catch (error) {
    console.error("Error updating task:", error);
    throw error;
  }
};

export const deleteTask = async (id: string): Promise<void> => {
  assertAuthenticated();

  try {
    const taskDocRef = doc(db, tasksCollectionName, id);
    await deleteDoc(taskDocRef);
  } catch (error) {
    console.error("Error deleting task:", error);
    throw error;
  }
};

export const getTaskById = async (id: string): Promise<Task | null> => {
  try {
    const docSnap = await getDoc(doc(db, tasksCollectionName, id));
    if (!docSnap.exists()) return null;
    return mapDocToTask(docSnap.id, docSnap.data() as Record<string, unknown>);
  } catch (error) {
    console.error("Error fetching task:", error);
    throw error;
  }
};
