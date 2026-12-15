import jwt from "jsonwebtoken";
import { env } from "../../env.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";

export async function verifyJWT(req, _res, next) {
  const authorization = req.header("Authorization");
  const bearerToken = authorization?.match(/^Bearer (\S+)$/i)?.[1];
  const token = req.cookies.accessToken || bearerToken;

  if (!token) throw new ApiError(401, "Please sign in first");

  let decodedToken;
  try {
    decodedToken = jwt.verify(token, env.ACCESS_TOKEN_SECRET);
  } catch {
    throw new ApiError(401, "Your session has expired. Please sign in again");
  }

  // Use the current account from MongoDB so route permissions use its current role.
  const user = await User.findById(decodedToken._id).select(
    "-password -refreshToken"
  );
  if (!user) throw new ApiError(401, "Please sign in again");

  req.user = user;
  next();
}

export function authenticatedRouteForFoodpartner(req, _res, next) {
  if (req.user.role !== "FOOD_PARTNER") {
    throw new ApiError(403, "This page is for food partner accounts");
  }

  next();
}
