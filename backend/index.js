import express from "express";
import { config } from "dotenv";
import morgan from "morgan";
import appRouter from "./routes/index.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import csrf from "csurf-csrf";

config();
const app = express();

//middlewares
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser(process.env.COOKIE_SECRET));

//remove it in production
app.use(morgan("dev"));

// CSRF protection setup
const csrfProtection = csrf({
  cookie: {
    key: "_csrf-secret",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  },
});
app.use(csrfProtection);

// Route to get CSRF token
app.get("/api/v1/csrf-token", (req, res) => {
  return res.status(200).json({ csrfToken: req.csrfToken() });
});

app.use("/api/v1", appRouter);

// CSRF error handler
app.use(function (err, req, res, next) {
  if (err.code !== "EBADCSRFTOKEN") return next(err);

  // handle CSRF token errors here
  res.status(403).json({ message: "Invalid CSRF token" });
});

export default app;
