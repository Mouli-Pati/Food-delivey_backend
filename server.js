import { env } from "./env.js";
import { app } from "./src/app.js";
import connectDB from "./src/db/db.js";

try {
  // Wait for MongoDB before accepting any requests.
  await connectDB();
  app.listen(env.PORT, () => {
    console.log(`Server is running on port ${env.PORT}`);
  });
} catch (error) {
  console.error("Could not start the server:", error.message);
  process.exitCode = 1;
}
