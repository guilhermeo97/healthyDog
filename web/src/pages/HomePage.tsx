import { roleLabels } from "../admin/labels";
import { useCurrentUser } from "../auth/auth-context";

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
