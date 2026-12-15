// import mongoose, { Schema } from "mongoose";
// import jwt from "jsonwebtoken";
// import bcrypt from "bcrypt";

// // 1. Food Partner Schema
// const foodPartnerSchema = new Schema(
//   {
//     username: {
//       type: String,
//       required: true,
//       unique: true,
//       lowercase: true,
//       trim: true,
//       index: true,
//     },

//     email: {
//       type: String,
//       required: true,
//       unique: true,
//       lowercase: true,
//       trim: true,
//     },

//     fullName: {
//       type: String,
//       required: true,
//       trim: true,
//       index: true,
//     },

//     contactNo: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     phone: {
//       type: String,
//       trim: true,
//     },

//     address: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     avatar: {
//       type: String, // Cloudinary URL
//       required: true,
//     },

//     coverImage: {
//       type: String, // Cloudinary URL
//     },

//     password: {
//       type: String,
//       required: [true, "Password is required"],
//     },

//     refreshToken: {
//       type: String,
//     },
//   },
  
//   {
//     timestamps: true,
//   }
// );

// // 2. Password Hashing Middleware
// foodPartnerSchema.pre("save", async function () {
//   if (!this.isModified("password")) return;

//   this.password = await bcrypt.hash(this.password, 10);
// });

// // 3. Password Checking Method
// foodPartnerSchema.methods.isPasswordCorrect = async function (password) {
//   return await bcrypt.compare(password, this.password);
// };

// // 4. Access Token Generation Method
// foodPartnerSchema.methods.generateAccessToken = function () {
//   return jwt.sign(
//     {
//       _id: this._id,
//       email: this.email,
//       username: this.username,
//           fullName: this.fullName,
//     //   type: "foodPartner"   
//     },
//       process.env.ACCESS_TOKEN_SECRET,
    
//     {
//       expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
//     }
//   );
// };

// // 5. Refresh Token Generation Method
// foodPartnerSchema.methods.generateRefreshToken = function () {
//   return jwt.sign(
//     {
//       _id: this._id,
//     },
//     process.env.REFRESH_TOKEN_SECRET,
//     {
//       expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
//     }
//   );
// };

// // 6. Export FoodPartner Model
// export const FoodPartner = mongoose.model("FoodPartner", foodPartnerSchema);
