import { v2 as cloudinary } from "cloudinary";
import { env } from "../../env.js";
import { ApiError } from "./ApiError.js";

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
});

export async function uploadOnCloudinary(path) {
  try {
    // Cloudinary checks the file as an image before returning the hosted URL.
    return await cloudinary.uploader.upload(path, { resource_type: "image" });
  } catch {
    throw new ApiError(
      502,
      "Image upload failed. Try another image or try again later"
    );
  }
}

export function removeCloudinaryImage(publicId) {
  return cloudinary.uploader.destroy(publicId);
}
