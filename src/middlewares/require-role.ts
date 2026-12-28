import type { NextFunction, Request, Response } from "express";
import type { Role } from "../models/types/roles";
import { forbidden } from "../services/access.service";

// Usar sempre depois do authMiddleware
export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.currentUser || !roles.includes(req.currentUser.role)) {
      return forbidden(res);
    }
    next();
  };
}
