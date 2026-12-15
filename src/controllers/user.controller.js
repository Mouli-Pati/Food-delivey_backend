import { rm } from "node:fs/promises";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/user.model.js";
import {
  uploadOnCloudinary,
  removeCloudinaryImage,
} from "../utils/Cloudinary.js";

const roles = ["USER", "FOOD_PARTNER"];
// HTTP-only cookies let the browser send tokens without exposing them to React.
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
};

export async function registerUser(req, res) {
  const avatarFile = req.files?.avatar?.[0];
  const coverFile = req.files?.coverImage?.[0];
  const imageUploads = [];

  try {
    const {
      fullName,
      email,
      username,
      address,
      phone,
      password,
      role = "USER",
    } = req.body || {};

    // Validate before uploading. Missing fields and repeated form fields are rejected too.
    const requiredFields = [
      fullName,
      email,
      username,
      address,
      phone,
      password,
    ];
    if (
      requiredFields.some((field) => typeof field !== "string" || !field.trim())
    ) {
      throw new ApiError(400, "Please fill in all required fields");
    }
    if (!roles.includes(role)) throw new ApiError(400, "Invalid account type");
    if (!avatarFile) throw new ApiError(400, "An avatar image is required");

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      throw new ApiError(400, "Enter a valid email address");
    }
    // Bcrypt uses at most 72 bytes of a password.
    if (Buffer.byteLength(password, "utf8") > 72) {
      throw new ApiError(400, "Choose a shorter password");
    }

    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
    });
    if (existingUser) {
      throw new ApiError(409, "An account already uses that email or username");

     }
      
    const avatar = await uploadOnCloudinary(avatarFile.path);
    imageUploads.push(avatar);
    let coverImage = "";
    if (coverFile) {
      const cover = await uploadOnCloudinary(coverFile.path);
      imageUploads.push(cover);
      coverImage = cover.secure_url;
    }

    // The User model hashes the password when saving a new account.
    const user = await User.create({
      fullName,
      email: normalizedEmail,
      username: normalizedUsername,
      address,
      phone,
      password,
      role,
      avatar: avatar.secure_url,
      coverImage,
    });

    res.status(201).json(
      new ApiResponse(
        201,
        {
          _id: user._id,
          fullName: user.fullName,
          username: user.username,
          email: user.email,
          address: user.address,
          phone: user.phone,
          avatar: user.avatar,
          coverImage: user.coverImage,
          role: user.role,
        },
        "Account registered successfully"
      )
    );
  } catch (error) {
    // Registration failed, so discard any hosted images the account will not use.
    await Promise.allSettled(
      imageUploads.map((image) => removeCloudinaryImage(image.public_id))
    );
    throw error;
  } finally {
    // Remove temporary files even if validation or upload failed.
    const files = [avatarFile, coverFile].filter(Boolean);
    await Promise.allSettled(
      files.map((file) => rm(file.path, { force: true }))
    );
  }
}

export async function loginUser(req, res) {
  const { email, username, emailOrUsername, password, role } = req.body || {};
  const identifier = emailOrUsername ?? email ?? username;

  if (
    typeof identifier !== "string" ||
    !identifier.trim() ||
    typeof password !== "string" ||
    !password.trim()
  ) {
    throw new ApiError(400, "Enter your email or username and password");
  }
  if (role !== undefined && !roles.includes(role)) {
    throw new ApiError(400, "Invalid account type");
  }

  // Use the same lowercase spelling as registration so the lookup is case insensitive.
  const value = identifier.trim().toLowerCase();
  const user = await User.findOne({
    $or: [{ email: value }, { username: value }],
  });

  if (!user || !(await user.isPasswordCorrect(password))) {
    throw new ApiError(401, "Incorrect email, username, or password");
  }
  if (role && user.role !== role) {
    throw new ApiError(403, "Use the sign-in page for your account type");
  }

  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  // Send only the account details the sign-in pages need.
  return res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(
      new ApiResponse(
        200,
        {
          user: {
            _id: user._id,
            fullName: user.fullName,
            username: user.username,
            email: user.email,
            role: user.role,
          },
        },
        "Signed in successfully"
      )
    );
}

export function getCurrentSession(req, res) {
  // verifyJWT looked up the account in MongoDB, so this is its current role.
  res.set("Cache-Control", "no-store");
  return res.json(new ApiResponse(200, { role: req.user.role }));
}

export async function logoutUser(req, res) {
  // $unset removes the stored field. Setting it to undefined does not remove it.
  await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });

  return res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new ApiResponse(200, null, "Signed out successfully"));
}
