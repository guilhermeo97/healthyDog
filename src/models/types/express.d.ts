import type { CurrentUser } from "./user-payload";

declare global {
  namespace Express {
    interface Request {
      currentUser?: CurrentUser;
    }
  }
}
