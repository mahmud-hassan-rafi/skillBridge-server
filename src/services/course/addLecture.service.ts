import Lecture from "../../modules/(student)/course/models/Lectures.model.js";
import type { ClientSession, Types } from "mongoose";
import type { ChapterInput } from "../../types/course.js";

export const addLecture = async (
  chaptersPayload: ChapterInput[],
  chapters: Array<{ _id: Types.ObjectId }>,
  session: ClientSession,
) => {
  const lectures = chaptersPayload.flatMap((chapter, chapterIndex) =>
    chapter.chapterContent.map((lecture, lectureIndex) => ({
      lectureTitle: lecture?.lectureTitle,
      lectureDuration: lecture?.lectureDuration,
      lectureUrl: lecture?.lectureUrl,
      lectureOrder: lectureIndex + 1,
      chapterId: chapters[chapterIndex]._id,
      isPreviewFree: lecture?.isPreviewFree,
    })),
  );

  if (lectures.length === 0) return null;

  const createdLectures = await Lecture.insertMany(lectures, { session });
  return createdLectures;
};
