import {
  createContext,
  useState,
  useContext,
  useCallback,
  type ReactNode,
  useEffect,
} from "react";
import app from "../config/firebase";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  deleteUser,
  onAuthStateChanged,
} from "firebase/auth";
import type { User } from "../types/User";
import {
  createUserDocument,
  getUserById,
  promoteBootstrapAdmin,
  
} from "../services/usersDataServiceFireBase";

type SignupData = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
};

const UserContext = createContext<{
  user: User | null;
  loading: boolean;
  signup: (userData: SignupData) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
} | undefined>(undefined);

async function waitForUserDocument(
  uid: string,
  attempts = 8,
  delayMs = 250,
): Promise<User | null> {
  for (let i = 0; i < attempts; i++) {
    const existing = await getUserById(uid);
    if (existing) return existing;
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  return null;
}

function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const auth = getAuth(app);

  const signup = useCallback(
    async ({ email, password, firstName, lastName, phone, address }: SignupData) => {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );

      try {
        const newUser = await createUserDocument({
          id: userCredential.user.uid,
          email: userCredential.user.email || email,
          displayName: `${firstName} ${lastName}`.trim(),
          role: "user",
          blocked: false,
          firstName,
          lastName,
          phone,
          address,
        });
        const bootstrappedUser = await promoteBootstrapAdmin(newUser);
        setUser(bootstrappedUser);
      } catch (error) {
        try {
          await deleteUser(userCredential.user);
        } catch {
          await signOut(auth);
        }
        throw error;
      }
    },
    [auth],
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );
      const userData = await getUserById(userCredential.user.uid);
      if (userData?.blocked) {
        await signOut(auth);
        throw new Error("ACCOUNT_BLOCKED");
      }
    },
    [auth],
  );

  const logout = useCallback(async () => {
    await signOut(auth);
  }, [auth]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        // Do not recreate profiles for deleted users; wait briefly for signup race.
        const userData = await waitForUserDocument(currentUser.uid);

        if (!userData) {
          await signOut(auth);
          setUser(null);
          return;
        }

        if (userData.blocked) {
          await signOut(auth);
          setUser(null);
          return;
        }

        const bootstrappedUser = await promoteBootstrapAdmin({
          ...userData,
          id: currentUser.uid,
        });
        setUser(bootstrappedUser);
      } catch (error) {
        console.error("Failed to load user:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, [auth]);

  return (
    <UserContext.Provider value={{ user, loading, signup, login, logout }}>
      {children}
    </UserContext.Provider>
  );
}

const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};

export { UserProvider, useUser };
