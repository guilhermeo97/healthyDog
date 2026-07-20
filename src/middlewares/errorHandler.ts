import type {
  ErrorRequestHandler,
  NextFunction,
  Request,
  Response,
} from "express";
import type { AppError } from "../utils/app-error";

export function errorHandler(
  err: AppError,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  console.error("Error:", err);
  const status = err.statusCode || 500;
  res.status(status).json({
    mensagem: err.message || "Erro interno",
  });
}
