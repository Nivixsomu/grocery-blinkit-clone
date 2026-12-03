const rateLimit = require("express-rate-limit");

// AUTH RATE LIMITER — scoped ONLY to /auth/login and /auth/register
// In production (Render/Vercel), trust proxy must be set in server.js
// so that the real client IP is used instead of the reverse-proxy IP.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 20, // configurable, default 20
  standardHeaders: true,   // Return `RateLimit-*` headers so clients know when to retry
  legacyHeaders: false,    // Disable `X-RateLimit-*` deprecated headers
  message: {
    message: "Too many login attempts. Please wait 15 minutes and try again."
  },
  // In development, allow more requests (skip if env says so)
  skip: () => process.env.NODE_ENV === "development" && process.env.SKIP_RATE_LIMIT === "true"
});

module.exports = authLimiter;
