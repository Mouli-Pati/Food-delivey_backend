import { Router } from "express";
import {
  createFood,
  getFoodItems,
  getAllFoodItems,
  getFoodPartnerItems,
  likeFood,
  saveFood,
  getSaveFood,
} from "../controllers/food.controller.js";
import { uploadBuffer } from "../middlewares/multer.middleware.js";
import {
  verifyJWT,
  authenticatedRouteForFoodpartner,
} from "../middlewares/auth.middleware.js";

const router = Router();

// Authenticate before accepting files. Only food partners can create posts.
router.use(verifyJWT);
router.post(
  "/create",
  authenticatedRouteForFoodpartner,
  uploadBuffer.single("video"),
  createFood
);
router.get("/", authenticatedRouteForFoodpartner, getFoodItems);
router.get("/all", getAllFoodItems);
router.get("/partner/:partnerId", getFoodPartnerItems);
router.post("/like", likeFood);
router.route("/save").get(getSaveFood).post(saveFood);

export default router;
