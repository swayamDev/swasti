import { createRateLimiter } from "./rate-limit";

/** Contact form limit: 5 messages per IP every 10 minutes. */
export const contactLimiter = createRateLimiter({
  limit: 5,
  windowMs: 10 * 60 * 1000,
});
