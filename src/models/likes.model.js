import mongoose, { Schema } from "mongoose";

const likeSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    food: {
      type: Schema.Types.ObjectId,
      ref: "Food",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Look up reactions by video and by account without scanning the whole collection.
likeSchema.index({ food: 1, user: 1 });
likeSchema.index({ user: 1 });

export const Like = mongoose.model("Like", likeSchema);
