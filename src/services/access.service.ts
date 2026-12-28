import type { Response } from "express";
import Database from "../database/database";
import type { CurrentUser } from "../models/types/user-payload";
import type { PublicUser } from "../models/types/user";
import { Role } from "../models/types/roles";

/*
  Regras de acesso por perfil:
    admin: tudo
    school_user: a própria escola, com seus usuários, cães e registros
    volunteer_user e guide_dog_user: o próprio cadastro e o cão ligado a ele,
      por guide_dogs.id_user ou por users.guidedog_id
*/
export type Scope = { condition: string; params: number[] };

// Condição SQL sobre a tabela guide_dogs com os cães que o usuário acessa
export function guideDogScope(user: CurrentUser): Scope {
  if (user.role === Role.ADMIN) {
    return { condition: "1 = 1", params: [] };
  }
  if (user.role === Role.SCHOOL_USER) {
    return { condition: "id_escola = ?", params: [user.schoolId] };
  }
  return {
    condition:
      "(id_user = ? OR id = (SELECT guidedog_id FROM users WHERE id = ?))",
    params: [user.userId, user.userId],
  };
}

export async function canAccessGuideDog(
  user: CurrentUser,
  guideDogId: number | null | undefined,
): Promise<boolean> {
  const scope = guideDogScope(user);
  const rows = await Database.query<any[]>(
    `SELECT id FROM guide_dogs WHERE id = ? AND ${scope.condition}`,
    [guideDogId ?? null, ...scope.params],
  );
  return rows.length > 0;
}

export function canAccessSchool(
  user: CurrentUser,
  schoolId: number | null | undefined,
): boolean {
  return user.role === Role.ADMIN || Number(schoolId) === user.schoolId;
}

// Escola usada para filtrar listas; null significa todas
export function schoolFilter(user: CurrentUser): number | null {
  return user.role === Role.ADMIN ? null : user.schoolId;
}

// Uma escola gerencia os próprios usuários, exceto os admins
export function canManageUser(user: CurrentUser, target: PublicUser): boolean {
  if (user.role === Role.ADMIN) return true;
  return (
    user.role === Role.SCHOOL_USER &&
    target.school === user.schoolId &&
    target.acessType !== Role.ADMIN
  );
}

// Verifica se o usuário pode citar outro usuário (userId) em um registro
export async function canReferenceUser(
  user: CurrentUser,
  targetId: number | null | undefined,
): Promise<boolean> {
  if (user.role === Role.ADMIN || targetId === null || targetId === undefined) {
    return true;
  }
  if (user.role !== Role.SCHOOL_USER) {
    return Number(targetId) === user.userId;
  }
  const rows = await Database.query<any[]>(
    "SELECT id FROM users WHERE id = ? AND school_id = ?",
    [targetId, user.schoolId],
  );
  return rows.length > 0;
}

export function forbidden(res: Response) {
  return res.status(403).json({ message: "Access denied" });
}
