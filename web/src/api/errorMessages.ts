import { ApiError } from "./client";

// A API responde em inglês; aqui ficam os casos que as telas sabem explicar
export function errorMessages(error: unknown): string[] {
  if (!(error instanceof ApiError)) {
    return ["Algo deu errado. Tente de novo."];
  }
  if (error.status === 403) {
    return ["Seu perfil não tem permissão para fazer isso."];
  }
  if (error.status === 404) {
    return ["Este registro não existe mais."];
  }
  return error.messages.map(translate);
}

const translations: Record<string, string> = {
  "Invalid email format": "Informe um e-mail válido.",
  "email must be an email": "Informe um e-mail válido.",
  // Texto que a API usa para dígito verificador errado
  "CNPJ must be longer than name": "O CNPJ não é válido. Confira os números.",
  "Phone must be at least 10 characters long":
    "O telefone precisa ter o DDD e pelo menos 10 números.",
  "Address must be at least 5 characters long":
    "O endereço precisa ter pelo menos 5 letras.",
  "Transfer reason must be at least 1 character long": "Preencha o motivo.",
  "Name must be at least 3 characters long": "O nome é curto demais.",
  "Full name must be at least 3 characters long": "O nome é curto demais.",
};

const duplicates: Record<string, string> = {
  cnpj: "Já existe uma escola com este CNPJ.",
  cpf: "Já existe um usuário com este CPF.",
  email: "Este e-mail já está em uso em outro cadastro.",
};

function translate(message: string): string {
  // Erro do MySQL repassado pela API, com a chave como "email" ou "users.email"
  const key = /^Duplicate entry .* for key '(?:\w+\.)?(\w+)'$/.exec(message)?.[1];
  return (key && duplicates[key]) || translations[message] || message;
}
