import Chapter from "../../modules/(student)/course/models/Chapter.model.js";
import type { ClientSession, Types } from "mongoose";
import type { ChapterInput } from "../../types/course.js";

export const addChapter = async (
  chaptersPayload: ChapterInput[],
  courseId: Types.ObjectId,
  session: ClientSession,
) => {
  const chapters = chaptersPayload.map((chapter, index) => ({
    chapterTitle: chapter.chapterTitle,
    chapterOrder: index + 1,
    courseId,
  }));

  const createdChapters = await Chapter.insertMany(chapters, { session });
  return createdChapters;
};
