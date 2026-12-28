import jwt from "jsonwebtoken";
import type { UserPayload } from "../models/types/user-payload";

export class JwtService {
  // Lê a chave do ambiente. Sem ela, qualquer pessoa poderia forjar tokens,
  // então não existe valor padrão.
  static getSecretKey(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET não está definido nas variáveis de ambiente");
    }
    return secret;
  }

  // Generate a token valid for 1 hour
  static generateToken(payload: Omit<UserPayload, "iat" | "exp">): string {
    return jwt.sign(payload, this.getSecretKey(), {
      expiresIn: "1h",
    });
  }

  // Validate the incoming token and return the typed payload
  static verifyToken(token: string): UserPayload {
    const secretKey = this.getSecretKey();
    try {
      const decoded = jwt.verify(token, secretKey);
      return decoded as UserPayload;
    } catch (error) {
      throw new Error("Invalid or expired token");
    }
  }
}
