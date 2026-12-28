import type { Dog } from "./dogs-api";

export const genderLabels: Record<Dog["gender"], string> = {
  F: "Fêmea",
  M: "Macho",
};

export function formatWeight(weight: number): string {
  return `${weight.toLocaleString("pt-BR")} kg`;
}

export function formatVet(name: string, crmv: string): string {
  return [name, crmv && `CRMV ${crmv}`].filter(Boolean).join(", ");
}
