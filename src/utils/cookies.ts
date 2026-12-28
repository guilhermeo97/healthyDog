import type { CookieOptions } from "express";

export const AUTH_COOKIE_NAME = "auth_token";

export function getAuthCookieOptions(): CookieOptions {
  return {
    httpOnly: true, // Impede acesso via JavaScript no cliente
    secure: process.env.NODE_ENV === "production", // Só envia via HTTPS em produção
    sameSite: "strict", // Protege contra ataques CSRF
  };
}

// Busca um cookie pelo nome no cabeçalho "Cookie", que pode conter vários
export function getCookie(
  cookieHeader: string | undefined,
  name: string,
): string | undefined {
  if (!cookieHeader) return undefined;
  for (const cookie of cookieHeader.split(";")) {
    const separator = cookie.indexOf("=");
    if (separator === -1) continue;
    if (cookie.slice(0, separator).trim() === name) {
      return cookie.slice(separator + 1).trim();
    }
  }
  return undefined;
}
