const express = require("express");
const router = express.Router();

const {
  registerUser,
  sendRegisterOtp,
  verifyRegisterOtp,
  loginUser,
  forgotPassword,
  resetPassword,
  getProfile,
  updateProfile,
  getFavorites,
  toggleFavorite,
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const authLimiter = require("../middleware/rateLimiter");
const { body } = require("express-validator");
const validate = require("../middleware/validate");

// ── Public Routes ──────────────────────────────────

// 1. Send OTP for Mobile Registration
router.post(
  "/send-register-otp",
  authLimiter,
  [
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("phone").notEmpty().withMessage("Phone number is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    body("confirmPassword").notEmpty().withMessage("Password confirmation is required"),
  ],
  validate,
  sendRegisterOtp
);

// 2. Verify OTP & Finalize Registration
router.post(
  "/verify-register-otp",
  authLimiter,
  [
    body("otp").isLength({ min: 4, max: 8 }).withMessage("Valid OTP is required"),
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  ],
  validate,
  verifyRegisterOtp
);

// 3. Direct Register (Backward-compatible fallback)
router.post(
  "/register",
  authLimiter,
  [
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    body("phone").notEmpty().withMessage("Phone number is required"),
  ],
  validate,
  registerUser
);

// 4. Login
router.post(
  "/login",
  authLimiter,
  [
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validate,
  loginUser
);

// 5. Forgot Password — request reset link
router.post(
  "/forgot-password",
  authLimiter,
  [
    body("email").isEmail().withMessage("Valid email is required"),
  ],
  validate,
  forgotPassword
);

// 6. Reset Password — consume token and save new password
router.post(
  "/reset-password",
  [
    body("token").notEmpty().withMessage("Token is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  ],
  validate,
  resetPassword
);

// ── Protected Routes ────────────────────────────────
router.get(
  "/profile",
  protect,
  allowRoles("customer", "vendor", "admin", "delivery"),
  getProfile
);

router.put(
  "/profile",
  protect,
  allowRoles("customer", "vendor", "admin", "delivery"),
  updateProfile
);

router.get("/favorites", protect, allowRoles("customer"), getFavorites);
router.post("/favorites/:productId", protect, allowRoles("customer"), toggleFavorite);

module.exports = router;
