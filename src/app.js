import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "../env.js";
import userRouter from "./routes/user.routes.js";
import foodRouter from "./routes/food.routes.js";

const app = express();

// The frontend needs permission to send the login cookie with API requests.
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

app.use("/api/v1/users", userRouter);
app.use("/api/v1/food", foodRouter);

app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Express sends errors here after a controller or upload middleware fails.
app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "An account already uses that email or username",
    });
  }

  let status = error.statusCode || error.status || 500;
  let message = error.message;

  if (error.name === "MulterError") {
    status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    message =
      error.code === "LIMIT_FILE_SIZE"
        ? "The file is too large"
        : error.message;
  } else if (error.name === "ValidationError") {
    status = 400;
  }

  // Send a safe message for server errors without exposing database or service details.
  if (status >= 500) {
    if (status === 500) console.error(error.name, "while handling a request");
    message =
      status === 502
        ? error.message
        : "Something went wrong. Please try again.";
  }

  return res.status(status).json({ success: false, message });
});

export { app };
