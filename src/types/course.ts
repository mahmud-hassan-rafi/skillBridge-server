import { Types } from "mongoose";
import { IUser } from "./express.js";

export interface LectureInput {
  lectureTitle: string;
  lectureDuration: number;
  lectureUrl: string;
  isPreviewFree?: boolean;
}

export interface ChapterInput {
  chapterTitle: string;
  chapterContent: LectureInput[];
}

export interface CourseInput {
  _id: Types.ObjectId;
  courseTitle: string;
  courseDescription: string;
  coursePrice: number;
  discount?: number;
  isPublished?: boolean;
  educator?: IUser | string;
  courseContent: ChapterInput[];
}

export interface UploadedImage {
  url?: string;
  public_id?: string;
}
