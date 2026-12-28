import { daysBetween } from "../dates";
import type { Medication, MedicationType } from "./dogs-api";

export const medicationLabels: Record<MedicationType, string> = {
  VACCINE: "Vacina",
  DEWORMER: "Vermífugo",
  ANTIPARASITIC: "Antiparasitário",
};

export const SOON_DAYS = 30;

export type Expiry = { overdue: boolean; label: string };

// null quando não há vencimento ou ele ainda está longe
export function expiryOf(
  { expirationDate }: Medication,
  today: string,
): Expiry | null {
  if (!expirationDate) return null;
  const days = daysBetween(today, expirationDate);
  if (days > SOON_DAYS) return null;
  if (days < 0) {
    return { overdue: true, label: days === -1 ? "Venceu ontem" : `Venceu há ${-days} dias` };
  }
  if (days === 0) return { overdue: false, label: "Vence hoje" };
  if (days === 1) return { overdue: false, label: "Vence amanhã" };
  return { overdue: false, label: `Vence em ${days} dias` };
}

export type Newer = {
  medication: Medication;
  // renewed: é o mesmo medicamento e tem o próprio vencimento, que passa a valer
  // no-expiry: é o mesmo medicamento, mas sem vencimento preenchido
  // unknown: falta o nome em um dos dois, e não dá para saber se é o mesmo
  kind: "renewed" | "no-expiry" | "unknown";
};

// Aplicação mais recente que substitui, ou pode substituir, esta. Na dúvida, o
// vencimento continua valendo: pior que um aviso a mais é esconder um atraso.
export function newerApplication(
  medication: Medication,
  all: Medication[],
): Newer | null {
  const newer = all
    .filter(
      (other) =>
        other.medicationType === medication.medicationType &&
        other.applicationDate > medication.applicationDate,
    )
    .sort((a, b) => b.applicationDate.localeCompare(a.applicationDate));

  const same = newer.filter(
    (other) => medication.name && sameName(other.name, medication.name),
  );
  const renewal = same.find((other) => other.expirationDate);
  if (renewal) return { medication: renewal, kind: "renewed" };
  if (same[0]) return { medication: same[0], kind: "no-expiry" };

  const unknown = newer.find((other) => !medication.name || !other.name);
  return unknown ? { medication: unknown, kind: "unknown" } : null;
}

// Ignora maiúsculas, acentos, espaços e pontuação: "V-10" e "v10" são iguais
function sameName(a: string, b: string): boolean {
  const normalize = (name: string) =>
    name
      .normalize("NFD")
      .replace(/[^\p{L}\p{N}]/gu, "")
      .toLowerCase();
  return normalize(a) === normalize(b);
}
