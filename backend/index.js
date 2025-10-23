// Import required dependencies using ES6 modules
import express from "express";
import { config } from "dotenv";
import morgan from "morgan";
import appRouter from "./routes/index.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import csrf from "tiny-csrf";

// Load environment variables from .env file
config();

// Create Express application instance
const app = express();

// Middlewares configuration
// CORS middleware - allows cross-origin requests from the frontend
// credentials: true enables sending cookies with cross-origin requests
app.use(cors({ origin: "http://localhost:5173", credentials: true }));

// Body parser middleware - parses incoming JSON request bodies
app.use(express.json());

// Cookie parser middleware - parses cookies attached to client requests
// Required for CSRF protection as tokens are stored in cookies
app.use(cookieParser(process.env.COOKIE_SECRET));

// CSRF (Cross-Site Request Forgery) protection middleware
// This protects against CSRF attacks by requiring a valid token for state-changing requests
// NOTE: This middleware must be placed after cookie-parser and before route handlers
// Configuration details:
// - cookie.key: Name of the cookie that stores the CSRF secret
// - sameSite: 'strict' prevents the cookie from being sent in cross-site requests
// - secure: Ensures cookie is only sent over HTTPS in production
// - httpOnly: Prevents client-side JavaScript from accessing the cookie
// - ignoreMethods: GET, HEAD, and OPTIONS requests don't require CSRF tokens
app.use(
  csrf({
    cookie: {
      key: "_csrf",
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
    },
    ignoreMethods: ["GET", "HEAD", "OPTIONS"],
  })
);

// Morgan middleware - HTTP request logger for development
// Remove this in production or configure appropriate logging level
app.use(morgan("dev"));

// Mount application routes under /api/v1 prefix
app.use("/api/v1", appRouter);

export default app;
