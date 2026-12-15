import { getCourse } from "../../../../services/course/getCourse.service.js";
import type { RequestHandler } from "express";

const getSingleCourse: RequestHandler = async (req, res) => {
  const id = String(req.params.id);
  try {
    const course = await getCourse(id);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    res.status(200).json({ course });
  } catch (error) {
    console.error("Error fetching course:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export default getSingleCourse;
