import express from "express";
import { config } from "dotenv";
import morgan from "morgan";
import appRouter from "./routes/index.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import csrf from "tiny-csrf";
config();
const app = express();

//middlewares
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser(process.env.COOKIE_SECRET));

// CSRF protection middleware
// NOTE: This should be placed after cookie-parser and before any route handlers.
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

// remove it in production
app.use(morgan("dev"));

app.use("/api/v1", appRouter);

export default app;
