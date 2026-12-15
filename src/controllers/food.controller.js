import { randomUUID } from "node:crypto";
import { isObjectIdOrHexString } from "mongoose";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Food } from "../models/food.model.js";
import { Like } from "../models/likes.model.js";
import { Save } from "../models/save.model.js";
import { User } from "../models/user.model.js";
import { uploadFile, removeVideo } from "../services/storage.service.js";

export async function createFood(req, res) {
  const { name, description = "" } = req.body || {};
  if (typeof name !== "string" || !name.trim()) {
    throw new ApiError(400, "Food name is required");
  }
  if (typeof description !== "string")
    throw new ApiError(400, "Enter a valid description");
  if (!req.file?.size) throw new ApiError(400, "Choose a food video");

  // Validate the form first, then upload the video and store its URL in MongoDB.
  const extension = {
    "video/mp4": "mp4",
    "video/webm": "webm",
    "video/quicktime": "mov",
  };
  const uploadedVideo = await uploadFile(
    req.file,
    `${randomUUID()}.${extension[req.file.mimetype]}`
  );
  let food;
  try {
    food = await Food.create({
      name,
      description,
      video: uploadedVideo.url,
      foodPartner: req.user._id,
    });
  } catch (error) {
    // If MongoDB cannot save the post, try to remove the unused video.
    await Promise.allSettled([removeVideo(uploadedVideo.fileId)]);
    throw error;
  }

  return res
    .status(201)
    .json(new ApiResponse(201, food, "Food created successfully"));
}

function usersByFood(reactions) {
  const result = new Map();
  for (const reaction of reactions) {
    const foodId = String(reaction.food);
    if (!result.has(foodId)) result.set(foodId, new Set());
    // A Set counts each user only once, including duplicate records from the old code.
    result.get(foodId).add(String(reaction.user));
  }
  return result;
}

async function addReactionDetails(foods, userId) {
  if (foods.length === 0) return [];

  // Read all reactions for this list in two queries instead of two queries per video.
  const foodIds = foods.map((food) => food._id);
  const [likes, saves] = await Promise.all([
    Like.find({ food: { $in: foodIds } })
      .select("food user")
      .lean(),
    Save.find({ food: { $in: foodIds } })
      .select("food user")
      .lean(),
  ]);
  const likesByFood = usersByFood(likes);
  const savesByFood = usersByFood(saves);

  // Derive totals from reactions so a failed or repeated write cannot leave stale counters.
  return foods.map((food) => {
    const likesForFood = likesByFood.get(String(food._id));
    const savesForFood = savesByFood.get(String(food._id));

    return {
      ...food,
      likeCount: likesForFood?.size ?? 0,
      savesCount: savesForFood?.size ?? 0,
      liked: likesForFood?.has(String(userId)) ?? false,
      saved: savesForFood?.has(String(userId)) ?? false,
    };
  });
}

export async function getFoodItems(req, res) {
  const foods = await Food.find({ foodPartner: req.user._id })
    .sort({ createdAt: -1 })
    .lean();
  const items = await addReactionDetails(foods, req.user._id);
  return res.json(new ApiResponse(200, items, "Your food videos"));
}

export async function getAllFoodItems(req, res) {
  const foods = await Food.find().sort({ createdAt: -1 }).lean();
  const items = await addReactionDetails(foods, req.user._id);
  return res.json(new ApiResponse(200, items, "All food videos"));
}

export async function getFoodPartnerItems(req, res) {
  const { partnerId } = req.params;
  if (!isObjectIdOrHexString(partnerId))
    throw new ApiError(400, "Invalid food partner ID");

  // Use the ID in the store link and select only the name shown on the store page.
  const partner = await User.findOne({ _id: partnerId, role: "FOOD_PARTNER" })
    .select("fullName")
    .lean();
  if (!partner) throw new ApiError(404, "Food partner not found");

  const foods = await Food.find({ foodPartner: partnerId })
    .sort({ createdAt: -1 })
    .lean();
  const items = await addReactionDetails(foods, req.user._id);
  return res.json(
    new ApiResponse(200, { partner, items }, "Food partner videos")
  );
}

async function setReaction(req, Model, stateField) {
  const { foodId } = req.body || {};
  if (!isObjectIdOrHexString(foodId))
    throw new ApiError(400, "Invalid food ID");
  if (!(await Food.exists({ _id: foodId })))
    throw new ApiError(404, "Food not found");

  const filter = { user: req.user._id, food: foodId };
  const requestedState = req.body[stateField];
  if (requestedState !== undefined && typeof requestedState !== "boolean") {
    throw new ApiError(400, "Reaction state must be true or false");
  }

  // A requested state is safe to retry. Older clients can still omit it to toggle.
  const active = requestedState ?? !(await Model.exists(filter));
  if (active) {
    await Model.updateOne(filter, { $setOnInsert: filter }, { upsert: true });
  } else {
    await Model.deleteMany(filter);
  }

  const users = await Model.distinct("user", { food: foodId });
  return {
    active: users.some((userId) => String(userId) === String(req.user._id)),
    count: users.length,
  };
}

export async function likeFood(req, res) {
  const { active, count } = await setReaction(req, Like, "liked");
  return res.json(new ApiResponse(200, { liked: active, likeCount: count }));
}

export async function saveFood(req, res) {
  const { active, count } = await setReaction(req, Save, "saved");
  return res.json(new ApiResponse(200, { saved: active, savesCount: count }));
}

export async function getSaveFood(req, res) {
  const saves = await Save.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate("food")
    .lean();
// console.log(saves)
  // A saved record can outlive its video. Skip those records and repeated bookmarks.
  const savesByFood = new Map();
  for (const save of saves) {
    if (save.food && !savesByFood.has(String(save.food._id))) {
      savesByFood.set(String(save.food._id), save);
    }
  }

  const savedItems = [...savesByFood.values()];
  const foods = await addReactionDetails(
    savedItems.map((save) => save.food),
    req.user._id
  );
  const items = savedItems.map((save, index) => ({
    ...save,
    food: foods[index],

  }));
  console.log(foods);
  console.log(items);
  return res.json(new ApiResponse(200, items, "Saved food videos"));
}
