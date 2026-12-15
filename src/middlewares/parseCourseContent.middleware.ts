import type { NextFunction, Request, Response } from "express";

export const parseCourseContent = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (req.body.courseContent && typeof req.body.courseContent === "string") {
    try {
      req.body.courseContent = JSON.parse(req.body.courseContent);
    } catch (error) {
      return res.status(400).json({
        message: "Invalid JSON format for courseContent",
      });
    }
  }
  next();
};
