import mongoose from "mongoose";

export const connectDB = async () => {
  const url = process.env.MONGO_URL;
  if (!url) throw new Error("MONGO_URL missing in .env");

  await mongoose.connect(url);
  console.log("DB connected successfully.");
};
