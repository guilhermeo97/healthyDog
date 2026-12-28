import type { Role } from "./roles";

export type UserPayload = {
  userId: string;
  email: string;
  role: Role;
};

// Usuário autenticado, disponível em req.currentUser
export type CurrentUser = {
  userId: number;
  schoolId: number;
  role: Role;
};
