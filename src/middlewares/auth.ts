import type { Request, Response, NextFunction } from "express";
import { JwtService } from "../services/jwt.service";
import { AUTH_COOKIE_NAME, getCookie } from "../utils/cookies";

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const token = getCookie(req.headers.cookie, AUTH_COOKIE_NAME);
  if (!token) {
    return res.status(401).json({ message: "Authentication cookie missing" });
  }

  try {
    const decoded = JwtService.verifyToken(token);
    req.currentUser = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}
