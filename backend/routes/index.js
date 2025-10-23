import { Router } from "express";
import userRoutes from "./user-routes.js";
import chatRoutes from "./chat-routes.js";

const appRouter = Router();

// CSRF Token Endpoint
// Provides a valid CSRF token to the client for subsequent state-changing requests
// The client should include this token in request headers or body for POST/PUT/DELETE operations
appRouter.get("/csrf-token", (req, res) => {
  // The csrf middleware adds the req.csrfToken() function.
  // We can use it to send a valid token to the client.
  res.status(200).json({ csrfToken: req.csrfToken() });
});

// User-related routes (authentication, profile, etc.)
appRouter.use("/user", userRoutes); //domain/api/v1/user

// Chat-related routes (messages, conversations, etc.)
appRouter.use("/chats", chatRoutes); //domain/api/v1/chats

export default appRouter;
