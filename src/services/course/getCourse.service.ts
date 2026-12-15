import Chapter from "../../modules/(student)/course/models/Chapter.model.js";
import Course from "../../modules/(student)/course/models/Course.model.js";
import Lecture from "../../modules/(student)/course/models/Lectures.model.js";
import { Types } from "mongoose";
import { CourseInput } from "../../types/course.js";

export const getCourse = async (courseId: string | Types.ObjectId) => {
  console.log(courseId);

  const courses: CourseInput[] = await Course.aggregate([
    {
      $match: {
        $expr: {
          $eq: ["$_id", new Types.ObjectId(courseId)],
        },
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
  ]);

  console.log(courses);
  if (!courses) return null;

  const course = courses[0];

  const chapters = await Chapter.find({ courseId: course._id }).lean();
  const chapterIds = chapters.map((ch) => ch._id);

  const lectures = await Lecture.find({
    chapterId: { $in: chapterIds },
  }).lean();

  // Group lectures by chapterId
  const lectureMap = new Map<string, typeof lectures>();
  lectures.forEach((lecture) => {
    const chapterId = lecture.chapterId.toString();
    const chapterLectures = lectureMap.get(chapterId) ?? [];
    chapterLectures.push(lecture);
    lectureMap.set(chapterId, chapterLectures);
  });

  const courseContent = chapters.map((chapter) => ({
    ...chapter,
    chapterContent: lectureMap.get(chapter._id.toString()) ?? [],
  }));

  return {
    ...course,
    courseContent,
    courseRatings: [],
    enrolledStudents: 8,
  };
};
