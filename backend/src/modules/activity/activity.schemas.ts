import { z } from "zod";

export const createActivityBody = z.object({
  kind: z.enum(["save_blocked", "download_blocked"]),
  // A code, so nothing the user typed can end up here.
  reason: z.string().regex(/^[A-Za-z_]{1,60}$/),
});
