export class ApiError extends Error {
  // 0 quando não houve resposta
  readonly status: number;
  // Uma ou mais mensagens; a validação da API pode devolver várias
  readonly messages: string[];

  constructor(status: number, messages: string[]) {
    super(messages.join(" "));
    this.name = "ApiError";
    this.status = status;
    this.messages = messages;
  }
}

const UNREACHABLE =
  "Não foi possível falar com o servidor. Verifique se a API está rodando e tente de novo.";

let onUnauthorized: () => void = () => {};

// Chamado em toda resposta 401, para encerrar a sessão em um só lugar
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

// A API usa três formatos de erro:
//   { errors: string[] }  validação
//   { message: string }   controllers e autenticação
//   { mensagem: string }  errorHandler
function readErrorMessages(status: number, body: unknown): string[] {
  if (body && typeof body === "object") {
    const { errors, message, mensagem } = body as Record<string, unknown>;
    if (Array.isArray(errors) && errors.length > 0) return errors.map(String);
    if (typeof message === "string" && message) return [message];
    if (typeof mensagem === "string" && mensagem) return [mensagem];
  }
  // Sem JSON, um 5xx costuma vir do proxy com a API fora do ar
  if (status >= 500) return [UNREACHABLE];
  return [`O servidor recusou o pedido (erro ${status}).`];
}

async function request<T>(
  method: string,
  path: string,
  data?: unknown,
): Promise<T> {
  let status: number;
  let ok: boolean;
  let text: string;
  try {
    const response = await fetch(`/api${path}`, {
      method,
      ...(data !== undefined && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
    });
    ({ status, ok } = response);
    text = await response.text();
  } catch {
    throw new ApiError(0, [UNREACHABLE]);
  }

  let body: unknown;
  let isJson = true;
  try {
    body = text ? JSON.parse(text) : undefined;
  } catch {
    isJson = false;
  }

  if (!ok) {
    if (status === 401) onUnauthorized();
    throw new ApiError(status, readErrorMessages(status, body));
  }
  if (!isJson) {
    throw new ApiError(status, ["O servidor enviou uma resposta inesperada."]);
  }
  return body as T;
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, data?: unknown) => request<T>("POST", path, data),
  patch: <T>(path: string, data: unknown) => request<T>("PATCH", path, data),
  delete: (path: string) => request<void>("DELETE", path),

  // Busca por id. Quando o registro não existe, a API responde 200 com [];
  // aqui isso vira um ApiError 404.
  async getById<T>(resource: string, id: number | string): Promise<T> {
    const body = await request<T | []>(
      "GET",
      `${resource}/${encodeURIComponent(id)}`,
    );
    if (Array.isArray(body) && body.length === 0) {
      throw new ApiError(404, ["Registro não encontrado."]);
    }
    return body as T;
  },
};
