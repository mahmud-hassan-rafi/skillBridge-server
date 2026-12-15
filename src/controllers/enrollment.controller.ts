import Enrollment from "../models/course/Enrollment.model.js";
import { getCourse } from "../services/course/getCourse.service.js";
import type { RequestHandler } from "express";

export const getEnrollemntsController: RequestHandler = async (req, res) => {
  const student = req.user;

  console.log(student);

  const enrollments = await Enrollment.find({ student: student.id }).lean();

  if (!enrollments) return res.status(200).json({ success: true, courses: [] });

  const courses = await Promise.all(
    enrollments?.map(async (item) => await getCourse(item.course)),
  );

  return res.status(200).json({ success: true, courses });
};

export const isEnrolledTheCourseController: RequestHandler = async (
  req,
  res,
) => {
  const student = req.user;
  const courseId = String(req.params.courseId);

  const isEnrolled = await Enrollment.find({
    course: courseId,
    student: student.id,
  }).lean();

  console.log(isEnrolled);
  if (isEnrolled.length === 0)
    return res.status(200).json({ isEnrolled: false });

  return res.status(200).json({ isEnrolled: true });
};
