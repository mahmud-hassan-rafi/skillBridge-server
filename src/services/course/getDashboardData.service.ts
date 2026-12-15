import Course from "../../modules/(student)/course/models/Course.model.js";
import { instructorEnrollmentList } from "./enrollmentList.service.js";
import type { Types } from "mongoose";

export default async function getDashbaordData(educator: string) {
  const enrollments = await instructorEnrollmentList(educator);
  const totalCourse = await Course.find({ educator }).countDocuments();

  return { latestEnrollments: enrollments, totalCourse };
}
