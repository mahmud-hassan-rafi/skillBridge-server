import type { NextFunction, Request, Response } from "express";
import { auth } from "../lib/auth.js";
import { fromNodeHeaders } from "better-auth/node";

export const isInstructor = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const user = await auth.api
    .getSession({
      headers: fromNodeHeaders(req.headers),
    })
    .then((session) => session?.user);

  // if no user or user role not matched to the instructor then return
  if (!user || user.role !== "instructor") {
    return res.status(401).json({ success: false, message: "unauthorized!" });
  }

  req.instructor = user;
  next();
};
