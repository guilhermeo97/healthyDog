import type { Role } from "./roles";

export type UserPayload = {
  userId: string;
  email: string;
  role: Role;
};
