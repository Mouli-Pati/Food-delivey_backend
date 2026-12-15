// import { asyncHandler } from "../utils/asyncHandler.js";
// import { ApiError } from "../utils/ApiError.js";
// import jwt from "jsonwebtoken";

// import { User } from "../models/user.model.js";
// import { FoodPartner } from "../models/foodpartner.model.js";

// export const verifyAnyUserJWT = asyncHandler(async (req, res, next) => {
//   try {
//     const token =
//       req.cookies?.accessToken ||
//       req.header("Authorization")?.replace("Bearer ", "");

//     if (!token) {
//       throw new ApiError(401, "Access token is required");
//     }

//     const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

//     // First check User collection
//     let account = await User.findById(decodedToken?._id).select(
//       "-password -refreshToken"
//     );

//     if (account) {
//       req.user = account;
//       req.accountType = "user";
//     } else {
//       // If not found, check FoodPartner collection
//       account = await FoodPartner.findById(decodedToken?._id).select(
//         "-password -refreshToken"
//       );

//       if (!account) {
//         throw new ApiError(401, "Invalid Access Token");
//       }

//       req.foodPartner = account;
//       req.accountType = "foodPartner";
//     }

//     next();
//   } catch (error) {
//     throw new ApiError(401, error?.message || "Invalid Access Token");
//   }
// });
