import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
// import User from "../models/Users.models.js";
import { validationResult } from "express-validator";
import type { RequestHandler } from "express";
import { getRequiredEnv } from "../config/env.js";
import { getErrorMessage, isMongoDuplicateKeyError } from "../utils/errors.js";
import { auth } from "../lib/auth.js";
import { CourseInput } from "../types/course.js";

// enrolled courses
export const enrollementsController: RequestHandler = async (req, res) => {
  const user = await auth.api
    .getSession({
      headers: new Headers(req.headers as HeadersInit),
    })
    .then((data) => data?.user);

  if (!user) {
    return res
      .status(404)
      .json({ message: "Login to see enrollments", navigate: "/login" });
  }

  // enrolled coureses services
  const enrolledCourses: CourseInput[] = [];

  return res.json({
    message: "success",
    enrolledCourses,
  });
};

// update profile controller (fullname, email, password)
// export const updateProfileController: RequestHandler = async (req, res) => {
//   const errors = validationResult(req);

//   if (!errors.isEmpty()) {
//     return res.status(400).json({ success: false, errors: errors.array() });
//   }

//   const user = req.user;
//   const userData = req.body;
//   const updates: Record<string, unknown> = {};

//   // add changes in the updates obj
//   // update firstname
//   if (userData?.firstname && user.fullname?.firstname !== userData?.firstname) {
//     updates["fullname.firstname"] = userData?.firstname;
//   }

//   // update lastname
//   if (userData?.lastname && user.fullname?.lastname !== userData?.lastname) {
//     updates["fullname.lastname"] = userData?.lastname;
//   }

//   // update email
//   if (userData?.email && user.email !== userData.email) {
//     updates["email"] = userData?.email;
//   }

//   // update password
//   if (userData?.newPassword) {
//     if (!userData?.oldPassword) {
//       return res.status(400).json({
//         success: false,
//         message: "You have to enter your old password",
//       });
//     }

//     const userWithPassword = await User.findById(user._id).select("+password");
//     if (!userWithPassword) {
//       return res
//         .status(404)
//         .json({ success: false, message: "User not found" });
//     }
//     const userOldPassword = userWithPassword.password;
//     const isPasswordMatched = await bcrypt.compare(
//       userData?.oldPassword,
//       userOldPassword,
//     );

//     if (isPasswordMatched) {
//       if (userData?.oldPassword === userData?.newPassword) {
//         return res.status(400).json({ success: false, message: "No changes" });
//       }

//       const newPasswordHash = await bcrypt.hash(userData?.newPassword, 10);
//       updates["password"] = newPasswordHash;

//       await User.findByIdAndUpdate(
//         user._id,
//         {
//           $set: updates,
//         },
//         { new: true, runValidators: true },
//       ).select("+password");

//       return res
//         .status(200)
//         .json({ success: true, message: "successfully updated" });
//     } else {
//       return res
//         .status(401)
//         .json({ success: false, message: "password not matched" });
//     }
//   }

//   // update user role
//   if (userData?.role && user.role !== userData?.role) {
//     updates["role"] = userData?.role;
//   }

//   // checking for - does the data is same as previous?
//   if (!updates || Object.keys(updates).length === 0) {
//     return res.status(400).json({ success: false, message: "No changes" });
//   }

//   try {
//     await User.findByIdAndUpdate(
//       user._id,
//       {
//         $set: updates,
//       },
//       { new: true, runValidators: true },
//     );
//   } catch (error) {
//     // MongoDB UNIQUE items error
//     if (isMongoDuplicateKeyError(error)) {
//       const field = Object.keys(error.keyValue)[0];

//       return res.status(400).json({
//         success: false,
//         message: `${field} already exists`,
//       });
//     }

//     return res.status(500).json({
//       success: false,
//       message: `Server Error: ${getErrorMessage(error)}`,
//     });
//   }

//   res.status(200).json({ success: true, message: "successfull" });
// };
