import type { NextFunction, Request, Response } from "express";
import { auth } from "../lib/auth.js";

export const isAuthenticatedMiddlewares = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const user = await auth.api.getSession({
    headers: new Headers(req.headers as HeadersInit),
  });

  if (!user) {
    return res.status(401).json({ message: "Not Logged In" });
  }

  req.user = user.user;
  req.session = user.session;
  next();
};
