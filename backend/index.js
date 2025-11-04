import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import csurf from "tiny-csrf";

import userRoutes from "./routes/user.route.js";
import messageRoutes from "./routes/message.route.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const __dirname = path.resolve();

const csrfSecret = process.env.CSRF_SECRET;
if (process.env.NODE_ENV === "production" && (!csrfSecret || csrfSecret.length < 32)) {
  console.error("CSRF_SECRET environment variable must be set in production with a string of 32 characters.");
  process.exit(1);
}
const csrfProtection = csurf(
  csrfSecret || "0123456789abcdef0123456789abcdef",
  ["POST", "PUT", "DELETE", "PATCH"]
);

app.use(express.json());
app.use(cookieParser());
app.use(cors());

app.use(csrfProtection);

app.get("/api/csrf-token", (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});

app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);

// ------------------ DEPLOYMENT ------------------

app.use(express.static(path.join(__dirname, "/frontend/dist")));

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "frontend", "dist", "index.html"));
});

// ------------------ DEPLOYMENT ------------------

mongoose
  .connect(process.env.MONGO_DB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.log("Error connecting to MongoDB", error.message);
  });
