import { supabase } from "@/lib/supabase";
import type { Session } from "@supabase/supabase-js";
import {
    createContext,
    useContext,
    useEffect,
    useState,
    type PropsWithChildren,
} from "react";

type AuthContextValue = {
  session: Session | null;
  loading: boolean;
  signUp: (
    email: string,
    password: string,
  ) => Promise<{ error: string | null }>;
  signIn: (
    email: string,
    password: string,
  ) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function signUp(email: string, password: string) {
    return supabase.auth.signUp({ email, password }).then(({ error }) => {
      return { error: error?.message ?? null };
    });
  }

  async function signIn(email: string, password: string) {
    return supabase.auth
      .signInWithPassword({ email, password })
      .then(({ error }) => {
        return { error: error?.message ?? null };
      });
  }

  async function signOut() {
    // call supabase.auth.signOut()
    return supabase.auth.signOut().then(({ error }) => {
      if (error) {
        console.error("Error signing out:", error.message);
      }
    });
  }

  return (
    <AuthContext.Provider value={{ session, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
