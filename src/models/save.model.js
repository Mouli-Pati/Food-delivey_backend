import mongoose, { Schema } from "mongoose";

const saveSchema = new Schema(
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
saveSchema.index({ food: 1, user: 1 });
saveSchema.index({ user: 1 });

export const Save = mongoose.model("Save", saveSchema);
