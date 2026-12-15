import streamifier from "streamifier";
import cloudinary from "../config/cloudinary.js";
import type { UploadApiResponse } from "cloudinary";

const uploadToCloudinary = (
  file: Express.Multer.File,
  folder = "courses",
): Promise<UploadApiResponse> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `skillbridge/${folder}`,
        resource_type: "auto",
      },
      (error, result) => {
        if (error) return reject(error);
        if (!result)
          return reject(new Error("Cloudinary upload returned no result"));
        resolve(result);
      },
    );
    streamifier.createReadStream(file.buffer).pipe(stream);
  });
};

export default uploadToCloudinary;
