import Enrollment from "../models/course/Enrollment.model.js";
import { getErrorMessage } from "../utils/errors.js";
import type { Types } from "mongoose";

/**
 * Create enrollment for a student in a course
 * @param {string} studentId - MongoDB User ID
 * @param {string} courseId - MongoDB Course ID
 * @param {string} paymentId - Stripe Payment Intent ID (for reference)
 * @returns {Object} Enrollment document
 */
export const createEnrollmentService = async (
  studentId: string | Types.ObjectId,
  courseId: string | Types.ObjectId,
  price: string | number,
  paymentId: string,
) => {
  try {
    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({
      student: studentId,
      course: courseId,
    });

    if (existingEnrollment) {
      console.log(
        "Student already enrolled in this course:",
        existingEnrollment._id,
      );
      return existingEnrollment;
    }

    // Create new enrollment
    const enrollment = await Enrollment.create({
      student: studentId,
      course: courseId,
      amount: Number(price),
      progress: 0,
    });

    return enrollment;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      // Duplicate key error - already enrolled
      console.log(
        "⚠️ Student already enrolled in this course (caught from DB)",
      );
      return await Enrollment.findOne({
        student: studentId,
        course: courseId,
      });
    }
    throw new Error(getErrorMessage(error));
  }
};

/**
 * Cancel enrollment (for refunds)
 * @param {string} studentId - MongoDB User ID
 * @param {string} courseId - MongoDB Course ID
 */
export const cancelEnrollmentService = async (
  studentId: string | Types.ObjectId,
  courseId: string | Types.ObjectId,
) => {
  try {
    const result = await Enrollment.deleteOne({
      student: studentId,
      course: courseId,
    });

    if (result.deletedCount > 0) {
      console.log("✅ Enrollment cancelled");
    } else {
      console.log("⚠️ No enrollment found to cancel");
    }

    return result;
  } catch (error) {
    console.error("❌ Error cancelling enrollment:", error);
    throw error;
  }
};
