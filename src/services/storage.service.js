import ImageKit, { toFile } from "@imagekit/nodejs";
import { env } from "../../env.js";
import { ApiError } from "../utils/ApiError.js";

const imagekit = new ImageKit({ privateKey: env.IMAGEKIT_PRIVATE_KEY });

export async function uploadFile(file, fileName) {
  try {
    // ImageKit expects a file object, so convert the buffer Multer gave us.
    return await imagekit.files.upload({
      file: await toFile(file.buffer, fileName, { type: file.mimetype }),
      fileName,
    });
  } catch {
    throw new ApiError(502, "Video upload failed. Please try again");
  }
}

export function removeVideo(fileId) {
  return imagekit.files.delete(fileId);
}
