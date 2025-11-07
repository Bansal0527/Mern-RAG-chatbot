import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import { doubleCsrf } from "csrf-csrf";
import { connectToDatabase } from "./db/connection.js";
import userRouter from "./routes/user.js";
import chatRouter from "./routes/chat.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(cookieParser());

// CSRF protection
const {
  invalidCsrfTokenError,
  generateToken,
  doubleCsrfProtection,
} = doubleCsrf({
  getSecret: () => process.env.CSRF_SECRET || "a-very-strong-and-secret-string",
  cookieName: "x-csrf-token",
  cookieOptions: {
    sameSite: "strict",
    path: "/",
    secure: process.env.NODE_ENV === "production",
  },
  size: 64,
  ignoredMethods: ["GET", "HEAD", "OPTIONS"],
});

// Route to get CSRF token
app.get("/api/csrf-token", (req, res) => {
  const csrfToken = generateToken(req, res);
  res.json({ csrfToken });
});

// Apply CSRF protection middleware
app.use(doubleCsrfProtection);

// Routes
app.use("/api/user", userRouter);
app.use("/api/chat", chatRouter);

// Error handling for invalid CSRF token
app.use((err, req, res, next) => {
  if (err === invalidCsrfTokenError) {
    res.status(403).json({ error: "CSRF token validation failed" });
  } else {
    next(err);
  }
});

// DB Connection
connectToDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.log(err);
  });
