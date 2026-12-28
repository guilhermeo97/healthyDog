import { Outlet } from "react-router";
import { useAuth } from "./auth-context";

// Segura todas as telas até saber se há alguém logado
export function SessionGate() {
  const { session, reload } = useAuth();

  if (session.status === "loading") {
    return (
      <main className="notice">
        <p role="status">Carregando…</p>
      </main>
    );
  }
  if (session.status === "error") {
    return (
      <main className="notice">
        <title>Sem conexão | HealthyDog</title>
        <h1>Não conseguimos abrir o HealthyDog</h1>
        <p role="alert">{session.message}</p>
        <button type="button" className="button" onClick={reload}>
          Tentar de novo
        </button>
      </main>
    );
  }
  return <Outlet />;
}
