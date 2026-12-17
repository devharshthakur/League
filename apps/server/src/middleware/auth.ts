import { SESSION_COOKIE, verifySession } from "../utils/session.ts";
import type { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError.ts";


export interface AuthRequest extends Request {
  user: { id: string };
}

//to check if the user has the token meaning logged in or not 
export function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  // req.cookies is populated by cookieParser();
  const token = req.cookies?.[SESSION_COOKIE] as string | undefined;

  const userId = verifySession(token);

  if (userId == null) {
    return next(new ApiError(401, "Unauthorized"));
  }

  // Verified: attach the identity so downstream handlers can use req.user.
  (req as AuthRequest).user = { id: userId }; //stroing the id in user to use it later

  next();
}
