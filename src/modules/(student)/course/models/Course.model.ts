import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
  {
    courseTitle: {
      type: String,
      required: true,
      trim: true,
    },
    courseDescription: {
      type: String, // HTML content
      required: true,
    },
    coursePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    educator: {
      type: String,
      required: true,
      index: true,
    },
    courseThumbnail: {
      url: {
        type: String,
        required: true,
      },
      public_id: {
        type: String,
        required: true,
      },
    },
  },
  {
    timestamps: true,
    minimize: false,
  },
);

const Course = mongoose.model("Course", courseSchema);

export default Course;
