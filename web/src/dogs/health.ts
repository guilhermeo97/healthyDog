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

// Aplicação mais recente do mesmo tipo. O registro não diz qual é a vacina, só
// o tipo e o fabricante, então isto informa quem lê, mas não anula o vencimento.
export function newerApplication(
  medication: Medication,
  all: Medication[],
): Medication | null {
  return all
    .filter(
      (other) =>
        other.medicationType === medication.medicationType &&
        other.applicationDate > medication.applicationDate,
    )
    .reduce<Medication | null>(
      (latest, other) =>
        !latest || other.applicationDate > latest.applicationDate
          ? other
          : latest,
      null,
    );
}
