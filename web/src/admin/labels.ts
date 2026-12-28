import type { Role } from "../api/types";

export const roleLabels: Record<Role, string> = {
  admin: "Administração",
  school_user: "Escola",
  volunteer_user: "Família socializadora",
  guide_dog_user: "Usuário de cão-guia",
};

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}

// A API guarda CPF e CNPJ como foram digitados, com ou sem pontuação
export function formatCpf(cpf: string): string {
  return onlyDigits(cpf).replace(
    /^(\d{3})(\d{3})(\d{3})(\d{2})$/,
    "$1.$2.$3-$4",
  );
}

export function formatCnpj(cnpj: string): string {
  return onlyDigits(cnpj).replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    "$1.$2.$3/$4-$5",
  );
}
