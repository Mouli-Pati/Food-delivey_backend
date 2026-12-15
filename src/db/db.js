import mongoose from "mongoose";
import { env } from "../../env.js";

export default async function connectDB() {
  // Let the startup code handle a failed connection.
  await mongoose.connect(env.MONGODB_URI);
  console.log("MongoDB connected");
}
