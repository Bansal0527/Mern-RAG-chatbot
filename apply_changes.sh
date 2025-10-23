#!/bin/bash
set -e
cat > backend/index.js << 'EOF'
// Import required dependencies
import express from "express";
import { config } from "dotenv";
import morgan from "morgan";
import appRouter from "./routes/index.js";
import cookieParser from "cookie-parser";
import cors from "cors";
// Import CSRF protection middleware to prevent Cross-Site Request Forgery attacks
import csrf from "csurf-csrf";

// Load environment variables from .env file
config();
const app = express();

// Middlewares configuration
// Enable CORS with specific origin and credentials support
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
// Parse incoming JSON requests
app.use(express.json());
// Parse cookies with secret for signed cookies
app.use(cookieParser(process.env.COOKIE_SECRET));

// HTTP request logger middleware (remove in production for performance)
app.use(morgan("dev"));

// CSRF protection setup
// Configure CSRF middleware to protect against Cross-Site Request Forgery attacks
// This ensures that state-changing requests come from authenticated users
const csrfProtection = csrf({
  cookie: {
    key: "_csrf-secret", // Cookie name for storing CSRF secret
    httpOnly: true, // Prevent client-side JavaScript access to the cookie
    secure: process.env.NODE_ENV === "production", // Use secure cookies in production (HTTPS only)
    sameSite: "strict", // Strict same-site policy to prevent CSRF attacks
  },
});
// Apply CSRF protection middleware to all routes
app.use(csrfProtection);

// Route to get CSRF token
// Frontend applications should call this endpoint to retrieve a CSRF token
// before making state-changing requests (POST, PUT, DELETE, etc.)
app.get("/api/v1/csrf-token", (req, res) => {
  return res.status(200).json({ csrfToken: req.csrfToken() });
});

// Mount application routes
app.use("/api/v1", appRouter);

// CSRF error handler
// Handle CSRF token validation errors and return appropriate error response
app.use(function (err, req, res, next) {
  // Check if the error is a CSRF token error
  if (err.code !== "EBADCSRFTOKEN") return next(err);

  // Return 403 Forbidden status with error message for invalid CSRF tokens
  res.status(403).json({ message: "Invalid CSRF token" });
});

export default app;
EOF