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
import {
  normalizeDislikes,
  normalizeLikes,
  normalizeSavedByUsers,
  resolveOwnerId,
} from "../utils/taskReactions";

const db = getFirestore(app);
const tasksCollectionName = "tasks";
const tasksCollection = collection(db, tasksCollectionName);

function assertAuthenticated(): string {
  const userId = getAuth(app).currentUser?.uid;
  if (!userId) {
    throw new Error("Unauthorized: user must be authenticated");
  }
  return userId;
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

function mapAssignedUserId(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  return String(value);
}

function mapDocToTask(id: string, data: Record<string, unknown>): Task {
  return {
    id,
    title: String(data.title ?? ""),
    description: String(data.description ?? ""),
    assignedUserId: mapAssignedUserId(data.assignedUserId),
    createdByUserId: resolveOwnerId(
      data.createdByUserId as string | undefined,
      data.userId as string | undefined,
    ),
    savedByUsers: normalizeSavedByUsers(data.savedByUsers),
    likes: normalizeLikes(data.likes),
    dislikes: normalizeDislikes(data.dislikes),
    columnId: String(data.columnId ?? data.column ?? ""),
    createdAt: toDate(
      data.createdAt as Date | { seconds: number; nanoseconds: number },
    ),
    status: (data.status as Task["status"]) ?? "pending",
    dueDate: toDate(
      data.dueDate as Date | { seconds: number; nanoseconds: number },
    ),
    priority: (data.priority as Task["priority"]) ?? "medium",
  };
}

export const addTask = async (
  task: Omit<Task, "id" | "createdAt" | "createdByUserId">,
): Promise<string> => {
  const currentUserId = assertAuthenticated();

  const taskData = {
    title: task.title,
    description: task.description,
    assignedUserId: task.assignedUserId,
    createdByUserId: currentUserId,
    columnId: task.columnId,
    savedByUsers: task.savedByUsers ?? [],
    likes: task.likes ?? [],
    dislikes: task.dislikes ?? [],
    status: task.status,
    dueDate: task.dueDate,
    priority: task.priority,
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(tasksCollection, taskData);
  return docRef.id;
};

export const getTasks = async (): Promise<Task[]> => {
  const querySnapshot = await getDocs(tasksCollection);
  return querySnapshot.docs.map((docSnap) =>
    mapDocToTask(docSnap.id, docSnap.data() as Record<string, unknown>),
  );
};

export const getTasksByColumnIds = async (
  columnIds: string[],
): Promise<Task[]> => {
  if (columnIds.length === 0) return [];

  const allTasks = await getTasks();
  const columnIdSet = new Set(columnIds);
  return allTasks.filter((task) => columnIdSet.has(task.columnId));
};

export const getMyTasks = async (userId: string): Promise<Task[]> => {
  const allTasks = await getTasks();
  return allTasks.filter((task) => task.assignedUserId === userId);
};

export const getSavedTasks = async (userId: string): Promise<Task[]> => {
  const allTasks = await getTasks();
  return allTasks.filter((task) => task.savedByUsers.includes(userId));
};

export const updateTask = async (
  id: string,
  updatedData: Partial<Omit<Task, "id" | "createdAt">>,
): Promise<void> => {
  assertAuthenticated();
  await updateDoc(doc(db, tasksCollectionName, id), updatedData);
};

export const deleteTask = async (id: string): Promise<void> => {
  assertAuthenticated();
  await deleteDoc(doc(db, tasksCollectionName, id));
};

export const getTaskById = async (id: string): Promise<Task | null> => {
  const docSnap = await getDoc(doc(db, tasksCollectionName, id));
  if (!docSnap.exists()) return null;
  return mapDocToTask(docSnap.id, docSnap.data() as Record<string, unknown>);
};
