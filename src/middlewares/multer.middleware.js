import { tmpdir } from "node:os";
import multer from "multer";
import { ApiError } from "../utils/ApiError.js";

// Multer gives disk uploads random names, so two users can upload the same filename.
export const upload = multer({
  dest: tmpdir(),
  limits: { fileSize: 5 * 1024 * 1024, files: 2, fields: 8 },
  fileFilter(_req, file, callback) {
    if (!file.mimetype.startsWith("image/")) {
      return callback(
        new ApiError(400, "Avatar and cover files must be images")
      );
    }
    callback(null, true);
  },
});

// ImageKit receives the video's buffer directly. Limit its size to protect server memory.
export const uploadBuffer = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024, files: 1, fields: 2 },
  fileFilter(_req, file, callback) {
    if (
      !["video/mp4", "video/webm", "video/quicktime"].includes(file.mimetype)
    ) {
      return callback(new ApiError(400, "Choose an MP4, WebM, or MOV video"));
    }
    callback(null, true);
  },
});
