import mongoose, { Schema } from "mongoose";

const foodSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    video: {
      type: String, // ImageKit video URL
      required: true,
    },

    description: {
      type: String,
      trim: true,
    },

    foodPartner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Keep the existing document fields. The API reports totals from Like and Save records.
    likeCount: {
      type: Number,
      default: 0,
    },

    savesCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const Food = mongoose.model("Food", foodSchema);
