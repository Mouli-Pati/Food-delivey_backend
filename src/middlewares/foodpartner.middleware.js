// import { asyncHandler } from "../utils/asyncHandler.js";
// import { ApiError } from "../utils/ApiError.js";
// import jwt from "jsonwebtoken";
// import { FoodPartner } from "../models/foodpartner.model.js";

// export const verifyFoodPartnerJWT = asyncHandler(async (req, _, next) => {
//   try {
//     // Get token from cookies or Authorization header
//     console.log("req.cookies:", req.cookies);

//     const token =
//       req.cookies?.accessToken ||
//       req.header("Authorization")?.replace("Bearer ", "");

//     console.log("token:", token);

//     // Check token availability
//     if (!token) {
//       throw new ApiError(401, "Unauthorized Food Partner request");
//     }

//     // Verify JWT token
//     const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

//     console.log("decodedToken:", decodedToken);

//     // Find Food Partner using decoded token ID
//     const foodPartner = await FoodPartner.findById(decodedToken?._id).select(
//       "-password -refreshToken"
//     );

//     // Check Food Partner existence
//     if (!foodPartner) {
//       throw new ApiError(401, "Invalid Access Token");
//     }

//     // Attach Food Partner details to request
//     req.foodPartner = foodPartner;

//     console.log("req.foodPartner:", req.foodPartner);

//     next();
//   } catch (error) {
//     throw new ApiError(
//       401,
//       error?.message || "Invalid Food Partner access token"
//     );
//   }
// });
