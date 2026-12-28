import type { User } from "../api/types";

// Espelha as regras de src/routes/routes.ts e src/services/access.service.ts da
// API. Quem decide de verdade é a API.

// Administração e escola: cadastram, editam e excluem registros
export function isManager(user: User): boolean {
  return user.acessType === "admin" || user.acessType === "school_user";
}

export const canManageDogs = isManager;

// Só a administração cadastra, inativa e reativa escolas
export function canManageSchools(user: User): boolean {
  return user.acessType === "admin";
}

// Uma escola gerencia os próprios usuários, exceto os da administração
export function canManageUser(user: User, target: User): boolean {
  if (user.acessType === "admin") return true;
  return (
    user.acessType === "school_user" &&
    target.school === user.school &&
    target.acessType !== "admin"
  );
}
