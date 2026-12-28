import { createContext, useContext } from "react";
import type { User } from "../api/types";

export type Session =
  | { status: "loading" }
  // Não deu para saber se há sessão, por exemplo com a API fora do ar
  | { status: "error"; message: string }
  | { status: "guest"; reason?: "expired" | "signed-out" }
  | { status: "user"; user: User };

export type Auth = {
  session: Session;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  reload: () => void;
};

export const AuthContext = createContext<Auth | null>(null);

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth precisa estar dentro de AuthProvider");
  return auth;
}

// Para telas dentro de ProtectedRoute, onde sempre há alguém logado
export function useCurrentUser(): User {
  const { session } = useAuth();
  if (session.status !== "user") {
    throw new Error("useCurrentUser precisa estar dentro de ProtectedRoute");
  }
  return session.user;
}
