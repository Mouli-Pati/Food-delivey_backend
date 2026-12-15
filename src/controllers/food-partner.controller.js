// import { asyncHandler } from "../utils/asyncHandler.js";
// import { ApiError } from "../utils/ApiError.js";
// import { FoodPartner } from "../models/foodpartner.model.js";
// import { uploadOnCloudinary } from "../utils/Cloudinary.js";
// import { ApiResponse } from "../utils/ApiResponse.js";

// // 1. Generate Access & Refresh Tokens
// const generateAccessAndRefreshTokens = async (foodPartnerId) => {
//   try {
//     const foodPartner = await FoodPartner.findById(foodPartnerId);

//     if (!foodPartner) {
//       throw new ApiError(404, "Food Partner not found");
//     }

//     const accessToken = foodPartner.generateAccessToken();
//     const refreshToken = foodPartner.generateRefreshToken();

//     // Save refresh token in database
//     foodPartner.refreshToken = refreshToken;

//     await foodPartner.save({ validateBeforeSave: false });

//     return { accessToken, refreshToken };
//   } catch (error) {
//     if (error instanceof ApiError) throw error;

//     console.log(error);

//     throw new ApiError(
//       500,
//       "Something went wrong while generating access and refresh tokens"
//     );
//   }
// };

// // 2. Food Partner Registration Controller
// const registerFoodPartner = asyncHandler(async (req, res) => {
//   // Get Food Partner details from frontend
//   const { fullName, email, username, password, contactNo, phone, address } =
//     req.body;

//   // Validate required fields
//   if (
//     [fullName, email, username, password, contactNo, address].some(
//       (field) => !field?.trim()
//     )
//   ) {
//     throw new ApiError(400, "All required fields must be filled");
//   }

//   // Check if Food Partner already exists
//   const existedFoodPartner = await FoodPartner.findOne({
//     $or: [{ email: email.toLowerCase() }, { username: username.toLowerCase() }],
//   });

//   if (existedFoodPartner) {
//     throw new ApiError(
//       409,
//       "Food Partner already exists with this email or username"
//     );
//   }

//   // Get avatar image path from Multer
//   const avatarLocalPath = req.files?.avatar?.[0]?.path;

//   // Get optional cover image path
//   let coverImageLocalPath;

//   if (
//     req.files &&
//     Array.isArray(req.files.coverImage) &&
//     req.files.coverImage.length > 0
//   ) {
//     coverImageLocalPath = req.files.coverImage[0].path;
//   }

//   // Avatar is required
//   if (!avatarLocalPath) {
//     throw new ApiError(400, "Avatar is required");
//   }

//   // Upload images to Cloudinary
//   const avatar = await uploadOnCloudinary(avatarLocalPath);

//   let coverImage;

//   if (coverImageLocalPath) {
//     coverImage = await uploadOnCloudinary(coverImageLocalPath);
//   }

//   // Check avatar upload success
//   if (!avatar) {
//     throw new ApiError(400, "Avatar upload failed, please try again");
//   }

//   // Create Food Partner in database
//   const foodPartner = await FoodPartner.create({
//     fullName,
//     email: email.toLowerCase(),
//     username: username.toLowerCase(),
//     password,
//     contactNo,
//     phone,
//     address,
//     avatar: avatar.url,
//     coverImage: coverImage?.url || "",
//   });

//   // Remove password and refreshToken from response
//   const createdFoodPartner = await FoodPartner.findById(foodPartner._id).select(
//     "-password -refreshToken"
//   );

//   // Check Food Partner creation
//   if (!createdFoodPartner) {
//     throw new ApiError(
//       500,
//       "Something went wrong while registering Food Partner"
//     );
//   }

//   // Send response
//   return res
//     .status(201)
//     .json(
//       new ApiResponse(
//         201,
//         createdFoodPartner,
//         "Food Partner registered successfully"
//       )
//     );
// });

// // build food partner login controller
// const loginFoodPartner = asyncHandler(async (req, res) => {

//     // data taken from frontend by req.body
//     // check if there is username, email are present or not
//     // find the food partner in database by email or username
//     // password check
//     // access & refresh token generation & send food partner
//     // send secure cookies & successfully login msg

//     const { email, username, password } = req.body;

//     if (!username && !email) {
//         throw new ApiError(400, "Email or username is required for login");
//     }

//     // Here either username or email is required for login.
//     // If both are not present, then throw error.

//     const foodPartner = await FoodPartner.findOne({
//         $or: [{ username }, { email }]
//     });

//     console.log("foodPartner:", foodPartner);

//     if (!foodPartner) {
//         throw new ApiError(404, "Food Partner not found with this email or username");
//     }

//     // password check
//     const ispasswordValid = await foodPartner.isPasswordCorrect(password);

//     if (!ispasswordValid) {
//         throw new ApiError(401, "Invalid Food Partner credentials");
//     }

//     const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(foodPartner._id);

//     const loggedInFoodPartner = await FoodPartner.findById(foodPartner._id)
//         .select("-password -refreshToken");

//     // cookie te set kora hocche data, food partner er
//     const options = {
//         httpOnly: true,
//         secure: true
//     };

//     return res.status(200)
//         .cookie("accessToken", accessToken, options)
//         .cookie("refreshToken", refreshToken, options)
//         .json(
//             new ApiResponse(
//                 200,
//                 {
//                     foodPartner: loggedInFoodPartner,
//                     accessToken: accessToken,
//                     refreshToken: refreshToken
//                 },
//                 "Food Partner logged in successfully"
//             )
//         );
// });

// // 4. Food Partner Logout Controller
// const logoutFoodPartner = asyncHandler(async (req, res) => {
//   // Remove refresh token from database
//   await FoodPartner.findByIdAndUpdate(
//     req.foodPartner._id,
//     {
//       $unset: {
//         refreshToken: 1,
//       },
//     },
//     {
//       new: true,
//     }
//   );

//   // Cookie options
//   const options = {
//     httpOnly: true,
//     secure: true,
//   };

//   // Clear cookies and send response
//   return res
//     .status(200)
//     .clearCookie("accessToken", options)
//     .clearCookie("refreshToken", options)
//     .json(new ApiResponse(200, {}, "Food Partner logged out successfully"));
// });

// // 5. Export Controllers
// export { registerFoodPartner, loginFoodPartner, logoutFoodPartner };
