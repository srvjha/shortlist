import { Router } from "express";
import { activityLimiter } from "../../middleware/rate-limit.js";
import { currentUser, requireAuth } from "../../middleware/require-auth.js";
import { validated } from "../../middleware/validate.js";
import { createActivityBody } from "./activity.schemas.js";
import { recordActivity } from "./activity.service.js";

export const activityRouter = Router();

// Problems only the browser sees, such as an edit it won't send because it breaks a limit.
activityRouter.post(
  "/activity",
  requireAuth,
  activityLimiter,
  ...validated({ body: createActivityBody }, async (req, res) => {
    void recordActivity({ userId: currentUser(req).id, kind: req.body.kind, detail: req.body.reason });
    res.status(204).end();
  }),
);
