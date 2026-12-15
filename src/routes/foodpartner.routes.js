// import { Router } from "express";

// import {
//   registerFoodPartner,
//   loginFoodPartner,
//   logoutFoodPartner,
// } from "../controllers/food-partner.controller.js";

// import { upload } from "../middlewares/multer.middleware.js";
// // import { verifyFoodPartnerJWT } from "../middlewares/foodpartner.middleware.js";

// const router = Router();

// // FoodPartner Registration
// router.route("/register").post(
//   upload.fields([
//     {
//       name: "avatar",
//       maxCount: 1,
//     },
//     {
//       name: "coverImage",
//       maxCount: 1,
//     },
//   ]),
//   registerFoodPartner
// );

// // FoodPartner Login
// // router.route("/login").post(loginFoodPartner);

// // Secured Routes
// // router.route("/logout").post(verifyFoodPartnerJWT, logoutFoodPartner);

// export default router;
