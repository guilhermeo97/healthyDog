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
  return error.messages;
}
