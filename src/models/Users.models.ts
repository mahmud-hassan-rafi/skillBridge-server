// import mongoose, { type Model, type Query } from "mongoose";
// import bcrypt from "bcrypt";
// import jwt from "jsonwebtoken";
// import { getRequiredEnv } from "../config/env.js";

// interface UserRecord {
//   fullname: {
//     firstname: string;
//     lastname?: string;
//   };
//   email: string;
//   password: string;
//   role: "instructor" | "student";
//   imageUrl: string;
//   isDeleted: boolean;
//   gender?: string;
//   enrolledCourses?: mongoose.Types.ObjectId[];
// }

// interface UserMethods {
//   generateAuthToken(): string;
//   comparePassword(password: string): Promise<boolean>;
// }

// interface UserModel extends Model<UserRecord, {}, UserMethods> {
//   hashPassword(password: string): Promise<string>;
// }

// const UserSchema = new mongoose.Schema<UserRecord, UserModel, UserMethods>(
//   {
//     fullname: {
//       firstname: {
//         type: String,
//         required: true,
//         minlength: [3, "Firstname must be at least 3 characters"],
//       },
//       lastname: { type: String, default: "" },
//     },
//     email: { type: String, required: true },
//     password: { type: String, required: true, select: false },
//     role: {
//       type: String,
//       enum: ["instructor", "student"],
//       default: "student",
//       required: true,
//     },
//     imageUrl: { type: String, required: true },
//     gender: { type: String },
//     enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
//     isDeleted: {
//       type: Boolean,
//       default: false,
//     },
//   },
//   { timestamps: true },
// );

// // gen auth token
// UserSchema.methods.generateAuthToken = function (
//   this: mongoose.HydratedDocument<UserRecord>,
// ) {
//   const token = jwt.sign(
//     {
//       _id: this._id,
//       role: this.role,
//     },
//     getRequiredEnv("JWT_SECRET"),
//     { expiresIn: "7d" },
//   );
//   return token;
// };

// // compare req password and db password
// UserSchema.methods.comparePassword = async function (
//   this: mongoose.HydratedDocument<UserRecord>,
//   password: string,
// ) {
//   return await bcrypt.compare(password, this.password);
// };

// // for hashing the password
// UserSchema.statics.hashPassword = async function (password: string) {
//   const salt = await bcrypt.genSalt(10);
//   const hashedPassword = await bcrypt.hash(password, salt);
//   return hashedPassword;
// };

// // jodi amader isDeleted false hoy then unique: true
// UserSchema.index(
//   { email: 1 },
//   { unique: true, partialFilterExpression: { isDeleted: false } },
// );

// // auto check before every find*(...) is user account is deleted or not
// UserSchema.pre(/^find/, function (this: Query<unknown, unknown>) {
//   if (!(this.getOptions() as { withDeleted?: boolean }).withDeleted) {
//     this.where({ isDeleted: false });
//   }
// });

// const User = mongoose.model<UserRecord, UserModel>("User", UserSchema);

// export default User;
