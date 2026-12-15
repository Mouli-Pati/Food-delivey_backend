import { Router } from "express";
import {
  registerUser,
  loginUser,
  getCurrentSession,
  logoutUser,
} from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// FormData names in React match the file names Multer expects here.
router.post(
  "/register",
  upload.fields([
    { name: "avatar", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
  ]),
  registerUser
);
router.post("/login", loginUser);
router.get("/me", verifyJWT, getCurrentSession);
router.post("/logout", verifyJWT, logoutUser);

export default router;
