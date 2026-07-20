import type { Request, Response, NextFunction } from "express";
import { JwtService } from "../services/jwt.service";

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  //console.log(req.headers.cookie);
  const auth_token = req.headers.cookie;

  if (!auth_token) {
    return res.status(401).json({ message: "Authorization header missing" });
  }

  const token = auth_token.split("=")[1];
  if (!token) {
    return res
      .status(401)
      .json({ message: "Token missing from Authorization header" });
  }

  try {
    const decoded = JwtService.verifyToken(token);
    req.currentUser = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}
