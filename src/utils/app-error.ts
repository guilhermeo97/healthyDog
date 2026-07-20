// interfaces/AppError.ts
export interface AppError extends Error {
  statusCode?: number; // Opcional, caso queira definir o status HTTP
}
