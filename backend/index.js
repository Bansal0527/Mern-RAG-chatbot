// Import required modules using ES6 syntax for better compatibility with modern packages
import express from "express";
import { config } from "dotenv";
import morgan from "morgan";
import appRouter from "./routes/index.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import csrf from "tiny-csrf";

// Load environment variables from .env file
config();
const app = express();

// Middlewares configuration

// CORS: Allow requests only from the frontend origin with credentials support
// This prevents unauthorized cross-origin requests while allowing our frontend to communicate
app.use(cors({ origin: "http://localhost:5173", credentials: true }));

// Parse incoming JSON request bodies
app.use(express.json());

// Parse cookies with secret for signed cookies support
// The secret is used to sign cookies and prevent tampering
app.use(cookieParser(process.env.COOKIE_SECRET));

// CSRF Protection Middleware
// Protects against Cross-Site Request Forgery attacks by requiring a valid token
// for state-changing operations (POST, PUT, DELETE, PATCH)
// NOTE: This should be placed after cookie-parser and before any route handlers.
app.use(
  csrf({
    cookie: {
      key: "_csrf", // Cookie name for storing CSRF token
      sameSite: "strict", // Prevents CSRF by not sending cookie in cross-site requests
      secure: process.env.NODE_ENV === "production", // HTTPS only in production
      httpOnly: true, // Prevents client-side JavaScript from accessing the cookie
    },
    ignoreMethods: ["GET", "HEAD", "OPTIONS"], // Safe methods that don't modify state
  })
);

// HTTP request logger middleware for development debugging
// Remove it in production
app.use(morgan("dev"));

// Mount all application routes under /api/v1
app.use("/api/v1", appRouter);

export default app;
