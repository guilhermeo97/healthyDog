import { useCallback, useEffect, useState, type ReactNode } from "react";
import { api, ApiError, setUnauthorizedHandler } from "../api/client";
import type { User } from "../api/types";
import { AuthContext, type Session } from "./auth-context";

// O cookie auth_token é httpOnly, então só a API sabe se há sessão
async function fetchSession(): Promise<Session> {
  try {
    return { status: "user", user: await api.get<User>("/me") };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return { status: "guest" };
    }
    return { status: "error", message: (error as Error).message };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>({ status: "loading" });

  useEffect(() => {
    // Só quem estava logado tem uma sessão para expirar. Senha errada também
    // responde 401 e não pode cair aqui.
    setUnauthorizedHandler(() =>
      setSession((current) =>
        current.status === "user"
          ? { status: "guest", reason: "expired" }
          : current,
      ),
    );
    let ignore = false;
    fetchSession().then((next) => {
      if (!ignore) setSession(next);
    });
    return () => {
      ignore = true;
      setUnauthorizedHandler(() => {});
    };
  }, []);

  const reload = useCallback(() => {
    setSession({ status: "loading" });
    fetchSession().then(setSession);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    await api.post("/login", { email, password });
    // O login não devolve os dados do usuário
    const user = await api.get<User>("/me");
    setSession({ status: "user", user });
  }, []);

  const signOut = useCallback(async () => {
    // Se falhar, o cookie continua valendo, então a sessão não é encerrada
    await api.post("/logout");
    setSession({ status: "guest", reason: "signed-out" });
  }, []);

  return (
    <AuthContext value={{ session, signIn, signOut, reload }}>
      {children}
    </AuthContext>
  );
}
