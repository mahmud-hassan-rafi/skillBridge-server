import Course from "../../modules/(student)/course/models/Course.model.js";
import Enrollment from "../../models/course/Enrollment.model.js";
import type { Types } from "mongoose";

export const instructorEnrollmentList = async (
  educator: string,
  limit = 12,
  skip = 0,
) => {
  const instructorCourses = await Course.find({ educator }).lean();

  const courseIds = instructorCourses.map((course) => course._id);

  if (!instructorCourses)
    throw new Error("instructor hasn't added any course yet");

  const enrollmentList = await Enrollment.aggregate([
    {
      $match: {
        course: {
          $in: courseIds,
        },
      },
    },
    {
      $skip: skip,
    },
    {
      $limit: limit,
    },
    {
      $lookup: {
        from: "courses",
        let: {
          courseId: "$course",
        },
        pipeline: [
          {
            $match: {
              $expr: {
                $eq: ["$_id", "$$courseId"],
              },
            },
          },
          {
            $project: {
              _id: 0,
              courseTitle: 1,
              coursePrice: 1,
              discount: 1,
            },
          },
        ],
        as: "course",
      },
    },
    {
      $lookup: {
        from: "user",
        let: {
          studentId: "$student",
        },
        pipeline: [
          {
            $match: {
              $expr: {
                $eq: ["$_id", "$$studentId"],
              },
            },
          },
          {
            $project: {
              name: 1,
              image: 1,
            },
          },
        ],
        as: "student",
      },
    },
    {
      $set: {
        course: {
          $arrayElemAt: ["$course", 0],
        },
        student: {
          $arrayElemAt: ["$student", 0],
        },
      },
    },
  ]);

  if (!enrollmentList || enrollmentList.length <= 0)
    throw new Error("No enrollment yet");

  return enrollmentList;
};
