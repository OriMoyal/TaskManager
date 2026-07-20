import { useEffect, useState } from "react";
import type { User } from "../types/User";
import { getAllUsers } from "../services/usersDataServiceFireBase";

let cachedUsers: User[] | null = null;
let usersPromise: Promise<User[]> | null = null;

function loadUsers(): Promise<User[]> {
  if (cachedUsers) return Promise.resolve(cachedUsers);
  if (!usersPromise) {
    usersPromise = getAllUsers()
      .then((users) => {
        cachedUsers = users;
        return users;
      })
      .catch((error) => {
        usersPromise = null;
        throw error;
      });
  }
  return usersPromise;
}

/** Clears the in-memory users cache (e.g. after admin changes). */
export function invalidateUsersDirectoryCache() {
  cachedUsers = null;
  usersPromise = null;
}

export function useUsersDirectory() {
  const [users, setUsers] = useState<User[]>(cachedUsers ?? []);
  const [loading, setLoading] = useState(!cachedUsers);

  useEffect(() => {
    let cancelled = false;

    loadUsers()
      .then((allUsers) => {
        if (!cancelled) {
          setUsers(allUsers);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUsers([]);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const getDisplayName = (userId: string | null | undefined): string | null => {
    if (!userId) return null;
    const match = users.find((u) => u.id === userId);
    return match?.displayName || match?.email || null;
  };

  return { users, loading, getDisplayName };
}
