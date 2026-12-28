import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { useAuth, useCurrentUser } from "../auth/auth-context";
import { isManager } from "../auth/permissions";

export function AppLayout() {
  const { signOut } = useAuth();
  const user = useCurrentUser();
  const [error, setError] = useState("");
  const location = useLocation();
  const previous = useRef(location);
  const mainRef = useRef<HTMLElement>(null);
  // Aviso deixado pela tela que acabou de salvar ou excluir algo
  const notice = (location.state as { notice?: string } | null)?.notice;

  // Trocar de tela não recarrega a página, então o leitor de tela só percebe
  // se o foco for para o conteúdo. Filtros na mesma tela não mexem no foco.
  useEffect(() => {
    if (previous.current === location) return;
    const samePage = previous.current.pathname === location.pathname;
    previous.current = location;
    if (samePage && !notice) return;
    mainRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [location, notice]);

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
        <nav className="app-nav" aria-label="Principal">
          <NavLink to="/caes">Cães-guia</NavLink>
          {isManager(user) && (
            <>
              <NavLink to="/transferencias">Transferências</NavLink>
              <NavLink to="/usuarios">Usuários</NavLink>
              <NavLink to="/escolas">Escolas</NavLink>
            </>
          )}
        </nav>
        <div className="app-account">
          <span>{user.fullName}</span>
          <button type="button" className="button-quiet" onClick={handleSignOut}>
            Sair
          </button>
        </div>
      </header>
      <main
        id="conteudo"
        ref={mainRef}
        className="app-main"
        tabIndex={-1}
      >
        {error && (
          <p className="message message-error" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="message" role="status">
            {notice}
          </p>
        )}
        <Outlet />
      </main>
    </>
  );
}
