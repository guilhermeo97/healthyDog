import jwt from "jsonwebtoken";
import type { UserPayload } from "../models/types/user-payload";

export class JwtService {
  private static readonly SECRET_KEY =
    process.env.JWT_SECRET || "fallback-secret-key";

  // Generate a token valid for 1 hour
  static generateToken(payload: Omit<UserPayload, "iat" | "exp">): string {
    return jwt.sign(payload, this.SECRET_KEY, {
      expiresIn: "1h",
    });
  }

  // Validate the incoming token and return the typed payload
  static verifyToken(token: string): UserPayload {
    try {
      const decoded = jwt.verify(token, this.SECRET_KEY);
      return decoded as UserPayload;
    } catch (error) {
      throw new Error("Invalid or expired token");
    }
  }
}
