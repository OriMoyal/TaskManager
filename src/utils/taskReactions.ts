import type { Task, TaskLikes } from "../types/Task";
import type { User } from "../types/User";

export type ReactionType = "like" | "dislike";

const emptyLikes = (): TaskLikes => ({ like: [], dislike: [] });

export function normalizeTaskLikes(likes: unknown): TaskLikes {
  if (likes && typeof likes === "object") {
    const data = likes as Record<string, unknown>;

    if (Array.isArray(data.like) || Array.isArray(data.dislike)) {
      return {
        like: Array.isArray(data.like) ? (data.like as string[]) : [],
        dislike: Array.isArray(data.dislike) ? (data.dislike as string[]) : [],
      };
    }
  }

  return emptyLikes();
}

export function computeReactionUpdate(
  task: Pick<Task, "likes">,
  userId: string,
  action: ReactionType,
): { likes: TaskLikes } {
  const likes = { ...normalizeTaskLikes(task.likes) };

  if (action === "like") {
    if (likes.like.includes(userId)) {
      likes.like = likes.like.filter((id) => id !== userId);
    } else {
      likes.like = [...likes.like, userId];
      likes.dislike = likes.dislike.filter((id) => id !== userId);
    }
  } else if (likes.dislike.includes(userId)) {
    likes.dislike = likes.dislike.filter((id) => id !== userId);
  } else {
    likes.dislike = [...likes.dislike, userId];
    likes.like = likes.like.filter((id) => id !== userId);
  }

  return { likes };
}

export function hasUserLiked(task: Pick<Task, "likes">, userId: string): boolean {
  return normalizeTaskLikes(task.likes).like.includes(userId);
}

export function hasUserDisliked(
  task: Pick<Task, "likes">,
  userId: string,
): boolean {
  return normalizeTaskLikes(task.likes).dislike.includes(userId);
}

export function canManageTask(user: User | null, task: Task): boolean {
  if (!user) return false;
  if (user.role === "admin") return true;
  return task.userId === user.uid;
}
