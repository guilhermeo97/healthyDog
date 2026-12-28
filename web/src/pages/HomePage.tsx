import type { Role } from "../api/types";
import { useCurrentUser } from "../auth/auth-context";

const roleLabels: Record<Role, string> = {
  admin: "Administração",
  school_user: "Escola",
  volunteer_user: "Família socializadora",
  guide_dog_user: "Usuário de cão-guia",
};

export function HomePage() {
  const user = useCurrentUser();
  return (
    <>
      <title>Início | HealthyDog</title>
      <h1>Olá, {user.fullName}</h1>
      <dl className="details">
        <dt>Perfil</dt>
        <dd>{roleLabels[user.acessType]}</dd>
        <dt>E-mail</dt>
        <dd>{user.email}</dd>
      </dl>
    </>
  );
}
