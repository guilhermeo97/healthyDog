import type { Request, Response, NextFunction } from "express";
import { JwtService } from "../services/jwt.service";
import UserModel from "../models/user.model";
import type { Role } from "../models/types/roles";
import { AUTH_COOKIE_NAME, getCookie } from "../utils/cookies";

const userModel = new UserModel();

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const token = getCookie(req.headers.cookie, AUTH_COOKIE_NAME);
  if (!token) {
    return res.status(401).json({ message: "Authentication cookie missing" });
  }

  let userId: number;
  try {
    userId = Number(JwtService.verifyToken(token).userId);
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  // Perfil e escola vêm do banco, para que mudanças valham sem novo login
  const user = await userModel.getId(userId);
  if (!user || !user.state) {
    return res.status(401).json({ message: "User not found or inactive" });
  }
  req.currentUser = {
    userId,
    schoolId: user.school!,
    role: user.acessType as Role,
  };
  next();
}
