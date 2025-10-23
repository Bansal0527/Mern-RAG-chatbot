import { Router } from "express";
import userRoutes from "./user-routes.js";
import chatRoutes from "./chat-routes.js";

// Create main application router
const appRouter = Router();

// CSRF token endpoint
// This endpoint allows clients to retrieve a valid CSRF token before making state-changing requests
// The token should be included in subsequent POST, PUT, DELETE, PATCH requests
// Usage: Client should call this endpoint first, then include the token in request headers or body
// Example: X-CSRF-Token header or _csrf field in request body
appRouter.get("/csrf-token", (req, res) => {
  // The csrf middleware automatically adds the req.csrfToken() function
  // This generates a valid token that the client must use for protected requests
  res.status(200).json({ csrfToken: req.csrfToken() });
});

// Mount user-related routes under /user path
// Full path: /api/v1/user
appRouter.use("/user", userRoutes);

// Mount chat-related routes under /chats path
// Full path: /api/v1/chats
appRouter.use("/chats", chatRoutes);

export default appRouter;
