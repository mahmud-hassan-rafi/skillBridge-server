import Course from "../models/Course.model.js";
import { addChapter } from "../../../../services/course/addChapter.service.js";
import { addCourse } from "../../../../services/course/addCourse.service.js";
import mongoose from "mongoose";
import { addLecture } from "../../../../services/course/addLecture.service.js";
import { validationResult } from "express-validator";
import { getInstructorCourses } from "../../../../services/course/getInstuctorCourses.service.js";
import { instructorEnrollmentList } from "../../../../services/course/enrollmentList.service.js";
import cloudinary from "../../../../config/cloudinary.js";
import getDashbaordData from "../../../../services/course/getDashboardData.service.js";
import { getCourse } from "../../../../services/course/getCourse.service.js";
import type { RequestHandler } from "express";
import type { CourseInput, UploadedImage } from "../../../../types/course.js";
import { getErrorMessage } from "../../../../utils/errors.js";

export const addCoursesController: RequestHandler = async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const instructor = req.instructor;
  const thumbnailBuffer = req.file;
  let uploadedImage: UploadedImage = {};

  if (!thumbnailBuffer) {
    return res
      .status(400)
      .json({ success: false, message: "Course thumbnail is required" });
  }

  const courseExists = await Course.findOne({
    courseTitle: req.body.courseTitle,
    educator: instructor.id,
  }).lean();

  if (courseExists) {
    return res.status(400).json({
      success: false,
      message: "course with same title already exists",
    });
  }

  const courseInput = req.body as CourseInput;
  const chaptersPayload = courseInput.courseContent;

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const course = await addCourse(
        courseInput,
        thumbnailBuffer,
        uploadedImage,
        instructor.id,
        session,
      );

      const chapters = await addChapter(chaptersPayload, course._id, session);
      const lectures = await addLecture(
        chaptersPayload,
        chapters ?? [],
        session,
      );

      const isCreated = await Course.aggregate([
        {
          $match: {
            _id: course._id,
          },
        },
        {
          $lookup: {
            from: "user",
            let: {
              educatorId: "$educator",
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $eq: ["$id", "$$educatorId"],
                  },
                },
              },
              {
                $project: {
                  _id: 0,
                  name: 1,
                  email: 1,
                },
              },
            ],
            as: "educator",
          },
        },
        {
          $set: {
            educator: {
              $arrayElemAt: ["$educator", 0],
            },
          },
        },
      ]).session(session);

      return res.status(201).json({
        success: true,
        message: "course creation successful",
        course: { ...isCreated[0] },
        chapters: [...(chapters ?? [])],
        lectures: [...(lectures ?? [])],
      });
    });
    session.endSession();
  } catch (error) {
    session.endSession();
    console.log(error);
    if (uploadedImage?.public_id) {
      cloudinary.uploader.destroy(uploadedImage.public_id);
    }
    return res.status(500).json({
      success: false,
      message: "error occurred while creating course",
    });
  }
};

export const getCourseController: RequestHandler = async (req, res) => {
  const { limit, skip } = req.query;

  const parsedLimit = Number(limit) || 12;
  const parsedSkip = Number(skip) || 0;
  const courses = await Course.find({})
    .sort({ createdAt: -1 })
    .limit(parsedLimit)
    .skip(parsedSkip)
    .lean();

  const AllCourses = await Promise.all(
    courses.map(async (course) => await getCourse(course._id)),
  );

  return res.status(200).json({ success: true, AllCourses });
};

export const getInstructorCoursesController: RequestHandler = async (
  req,
  res,
) => {
  const instructor = req.instructor;
  if (!instructor)
    return res
      .status(403)
      .json({ success: false, message: "be an instructor first" });

  try {
    const instructorCourses = await getInstructorCourses(instructor.id);

    return res
      .status(200)
      .json({ success: true, courses: [...instructorCourses] });
  } catch (error) {
    console.log(error);
    return res.status(400).json({
      success: false,
      message: getErrorMessage(error),
    });
  }
};

export const getEnrollmentsController: RequestHandler = async (req, res) => {
  const instructor = req.instructor;
  if (!instructor)
    return res
      .status(401)
      .json({ success: false, message: "only for instructor" });

  try {
    const enrollments = await instructorEnrollmentList(instructor.id);

    return res.status(200).json({ success: true, enrollments });
  } catch (error) {
    console.log(error);
    return res.status(400).json({ success: false, error });
  }
};

export const getDashboardDataController: RequestHandler = async (req, res) => {
  const instructor = req.instructor;

  try {
    const dashboardData = await getDashbaordData(instructor.id);

    return res.status(200).json({ success: true, dashboard: dashboardData });
  } catch (error) {
    console.log(error);
    return res
      .status(400)
      .json({ success: false, message: getErrorMessage(error) });
  }
};
