import type { User } from "../api/types";

// Espelha as regras de src/routes/routes.ts da API: só administração e escola
// cadastram cães e excluem registros. Quem decide de verdade é a API.
export function canManageDogs(user: User): boolean {
  return user.acessType === "admin" || user.acessType === "school_user";
}
