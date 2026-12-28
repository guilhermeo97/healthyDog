import { Outlet } from "react-router";
import type { User } from "../api/types";
import { useCurrentUser } from "./auth-context";

// Envolve rotas que só alguns perfis podem abrir
export function RequireAccess({ allow }: { allow: (user: User) => boolean }) {
  if (allow(useCurrentUser())) return <Outlet />;
  return (
    <>
      <title>Sem permissão | HealthyDog</title>
      <h1>Sem permissão</h1>
      <p>Seu perfil não tem acesso a esta página.</p>
    </>
  );
}
