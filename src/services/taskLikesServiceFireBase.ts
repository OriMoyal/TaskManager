import {
  getFirestore,
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import app from "../config/firebase";
import type { TaskLikes } from "../types/Task";
import type { TaskUserReaction } from "../types/TaskLike";
import type { ReactionType } from "../utils/taskReactions";

const db = getFirestore(app);

function likesCollection(taskId: string) {
  return collection(db, "tasks", taskId, "likes");
}

function likeDocRef(taskId: string, userId: string) {
  return doc(db, "tasks", taskId, "likes", userId);
}

function assertAuthenticatedUser(expectedUid: string): void {
  const currentUid = getAuth(app).currentUser?.uid;
  if (!currentUid || currentUid !== expectedUid) {
    throw new Error("Unauthorized: user must be authenticated");
  }
}

export async function getLikesForTask(taskId: string): Promise<TaskLikes> {
  const empty: TaskLikes = { like: [], dislike: [] };

  try {
    const snapshot = await getDocs(likesCollection(taskId));
    const likes: TaskLikes = { like: [], dislike: [] };

    snapshot.docs.forEach((docSnap) => {
      const reaction = docSnap.data().reaction as TaskUserReaction;
      if (reaction === "like") {
        likes.like.push(docSnap.id);
      } else if (reaction === "dislike") {
        likes.dislike.push(docSnap.id);
      }
    });

    return likes;
  } catch {
    return empty;
  }
}

export async function toggleUserReaction(
  taskId: string,
  userId: string,
  action: ReactionType,
): Promise<TaskLikes> {
  assertAuthenticatedUser(userId);

  const userLikeRef = likeDocRef(taskId, userId);
  const userLikeSnap = await getDoc(userLikeRef);
  const currentReaction = userLikeSnap.exists()
    ? (userLikeSnap.data().reaction as TaskUserReaction)
    : null;

  let nextReaction: TaskUserReaction | null = null;

  if (action === "like") {
    nextReaction = currentReaction === "like" ? null : "like";
  } else {
    nextReaction = currentReaction === "dislike" ? null : "dislike";
  }

  if (nextReaction === null) {
    await deleteDoc(userLikeRef);
  } else {
    await setDoc(userLikeRef, { reaction: nextReaction });
  }

  return getLikesForTask(taskId);
}
