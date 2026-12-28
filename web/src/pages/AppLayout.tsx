import { useState } from "react";
import { Link, Outlet } from "react-router";
import { useAuth, useCurrentUser } from "../auth/auth-context";

export function AppLayout() {
  const { signOut } = useAuth();
  const user = useCurrentUser();
  const [error, setError] = useState("");

  async function handleSignOut() {
    setError("");
    try {
      await signOut();
    } catch {
      setError("Não foi possível sair. Você continua conectado; tente de novo.");
    }
  }

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>
      <header className="app-header">
        <Link to="/" className="brand">
          HealthyDog
        </Link>
        <div className="app-account">
          <span>{user.fullName}</span>
          <button type="button" className="button-quiet" onClick={handleSignOut}>
            Sair
          </button>
        </div>
      </header>
      <main id="conteudo" className="app-main" tabIndex={-1}>
        {error && (
          <p className="message message-error" role="alert">
            {error}
          </p>
        )}
        <Outlet />
      </main>
    </>
  );
}
