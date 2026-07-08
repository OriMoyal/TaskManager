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
  ensureUserDocument,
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
      await signInWithEmailAndPassword(auth, email, password);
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
        const userData = await ensureUserDocument(
          currentUser.uid,
          currentUser.email || "",
        );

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
