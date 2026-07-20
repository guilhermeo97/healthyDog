// types/express.d.ts
import { UserPayload } from "../types";

declare global {
  namespace Express {
    interface Request {
      currentUser?: UserPayload;
    }
  }
}
