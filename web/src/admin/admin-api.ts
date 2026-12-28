import { api } from "../api/client";
import type { School, Status, User } from "../api/types";
import { toDay } from "../dates";

// Datas em "AAAA-MM-DD"
export type Transfer = {
  id: number;
  guideDogId: number;
  userId: number;
  startDate: string;
  endDate: string | null;
  transferReason: string;
};

function readUser(row: User): User {
  return { ...row, birthDate: toDay(row.birthDate) };
}

function readTransfer(row: Transfer): Transfer {
  return {
    ...row,
    startDate: toDay(row.startDate),
    endDate: toDay(row.endDate),
    transferReason: row.transferReason ?? "",
  };
}

export async function listSchools(status: Status): Promise<School[]> {
  const rows = await api.get<School[]>(`/school/all/${status}`);
  return rows.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

export function getSchool(id: string): Promise<School> {
  return api.getById<School>("/school", id);
}

export async function listUsers(status: Status): Promise<User[]> {
  const rows = await api.get<User[]>(`/user/all/${status}`);
  return rows
    .map(readUser)
    .sort((a, b) => a.fullName.localeCompare(b.fullName, "pt-BR"));
}

export async function getUser(id: string): Promise<User> {
  return readUser(await api.getById<User>("/user", id));
}

export async function listTransfers(): Promise<Transfer[]> {
  const rows = await api.get<Transfer[]>("/guide-dog-transfers/all");
  return rows
    .map(readTransfer)
    .sort((a, b) => b.startDate.localeCompare(a.startDate) || b.id - a.id);
}

export async function getTransfer(id: string): Promise<Transfer> {
  return readTransfer(await api.getById<Transfer>("/guide-dog-transfers", id));
}
