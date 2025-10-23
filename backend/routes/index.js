import { Router } from "express";
import userRoutes from "./user-routes.js";
import chatRoutes from "./chat-routes.js";

const appRouter = Router();

// CSRF token endpoint
appRouter.get("/csrf-token", (req, res) => {
  // The csrf middleware adds the req.csrfToken() function.
  // We can use it to send a valid token to the client.
  res.status(200).json({ csrfToken: req.csrfToken() });
});

appRouter.use("/user", userRoutes); //domain/api/v1/user
appRouter.use("/chats", chatRoutes); //domain/api/v1/chats

export default appRouter;
