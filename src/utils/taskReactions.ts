import type { Board } from "../types/Board";
import type { Column } from "../types/Column";
import type { Task } from "../types/Task";
import type { User } from "../types/User";

export type ReactionType = "like" | "dislike";

export function normalizeUserIdArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

export function normalizeSavedByUsers(value: unknown): string[] {
  return normalizeUserIdArray(value);
}

export function normalizeLikes(value: unknown): string[] {
  return normalizeUserIdArray(value);
}

export function normalizeDislikes(value: unknown): string[] {
  return normalizeUserIdArray(value);
}

export function resolveOwnerId(
  createdByUserId?: string | null,
  legacyUserId?: string | null,
): string {
  const ownerId = String(createdByUserId ?? legacyUserId ?? "").trim();
  return ownerId;
}

export function isResourceOwner(
  user: User | null,
  ownerId: string,
): boolean {
  return Boolean(user?.id && ownerId && user.id === ownerId);
}

export function isAdmin(user: User | null): boolean {
  return user?.role === "admin";
}

export function canManageBoard(user: User | null, board: Board): boolean {
  return (
    isAdmin(user) ||
    isResourceOwner(user, resolveOwnerId(board.createdByUserId))
  );
}

export function canManageColumn(user: User | null, column: Column): boolean {
  return (
    isAdmin(user) ||
    isResourceOwner(user, resolveOwnerId(column.createdByUserId))
  );
}

export function canCreateTaskInColumn(user: User | null, _column: Column): boolean {
  // Any signed-in user can create (and assign) tasks in any column.
  return Boolean(user?.id);
}

export function canManageTask(user: User | null, task: Task): boolean {
  return (
    isAdmin(user) ||
    isResourceOwner(user, resolveOwnerId(task.createdByUserId))
  );
}

export function computeSaveUpdate(
  task: Pick<Task, "savedByUsers">,
  userId: string,
): { savedByUsers: string[] } {
  const savedByUsers = [...normalizeSavedByUsers(task.savedByUsers)];

  if (savedByUsers.includes(userId)) {
    return { savedByUsers: savedByUsers.filter((id) => id !== userId) };
  }

  return { savedByUsers: [...savedByUsers, userId] };
}

export function computeReactionUpdate(
  task: Pick<Task, "likes" | "dislikes">,
  userId: string,
  action: ReactionType,
): { likes: string[]; dislikes: string[] } {
  const likes = [...normalizeLikes(task.likes)];
  const dislikes = [...normalizeDislikes(task.dislikes)];

  if (action === "like") {
    if (likes.includes(userId)) {
      return { likes: likes.filter((id) => id !== userId), dislikes };
    }
    return {
      likes: [...likes, userId],
      dislikes: dislikes.filter((id) => id !== userId),
    };
  }

  if (dislikes.includes(userId)) {
    return { likes, dislikes: dislikes.filter((id) => id !== userId) };
  }

  return {
    likes: likes.filter((id) => id !== userId),
    dislikes: [...dislikes, userId],
  };
}

export function hasUserLiked(task: Pick<Task, "likes">, userId: string): boolean {
  return normalizeLikes(task.likes).includes(userId);
}

export function hasUserDisliked(
  task: Pick<Task, "dislikes">,
  userId: string,
): boolean {
  return normalizeDislikes(task.dislikes).includes(userId);
}

export function hasUserSaved(
  task: Pick<Task, "savedByUsers">,
  userId: string,
): boolean {
  return normalizeSavedByUsers(task.savedByUsers).includes(userId);
}
