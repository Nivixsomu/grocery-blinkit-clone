const User = require("../models/User");
const Otp = require("../models/Otp");
const Product = require("../models/Product");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { sendEmail, sendRegistrationOtpEmail, isEmailConfigured } = require("../utils/emailProvider");

// ─────────────────────────────────────────
// 1. DIRECT REGISTER USER (Backward compatible)
// ─────────────────────────────────────────
const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;

    // 1. Check required fields
    if (!name || !email || !password || !phone) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    // 2. Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // 3. Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Create user in DB
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: role || "customer"
    });

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────
// 2. SEND REGISTRATION EMAIL OTP
// ─────────────────────────────────────────
const sendRegisterOtp = async (req, res) => {
  try {
    const { name, email, phone, password, confirmPassword } = req.body;

    if (!name || !email || !phone || !password || !confirmPassword) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const cleanPhone = phone.replace(/[\s-]/g, "");
    if (!/^(\+91)?[6-9][0-9]{9}$/.test(cleanPhone) && !/^\+?[0-9]{10,15}$/.test(cleanPhone)) {
      return res.status(400).json({ message: "Please enter a valid 10-digit Indian mobile number" });
    }

    // Check if email already registered
    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return res.status(400).json({ message: "Email already registered. Please login." });
    }

    // Check if phone already registered
    const existingPhone = await User.findOne({ phone: cleanPhone });
    if (existingPhone) {
      return res.status(400).json({ message: "Mobile number already in use. Please login." });
    }

    // Rate Limiting & Cooldown (60 seconds between resends)
    const existingOtp = await Otp.findOne({ email: normalizedEmail, purpose: "register" });
    if (existingOtp && existingOtp.lastSentAt) {
      const elapsedSec = Math.floor((Date.now() - new Date(existingOtp.lastSentAt).getTime()) / 1000);
      if (elapsedSec < 60) {
        return res.status(429).json({
          message: `Please wait ${60 - elapsedSec} seconds before requesting a new OTP.`
        });
      }
    }

    // Generate cryptographically random 6-digit OTP
    const rawOtp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = crypto.createHash("sha256").update(rawOtp).digest("hex");
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Attempt Email delivery
    const emailResult = await sendRegistrationOtpEmail(normalizedEmail, name.trim(), rawOtp);
    if (!emailResult.success) {
      return res.status(503).json({
        message: emailResult.error || "Failed to deliver Email OTP. Please check mail configuration."
      });
    }

    // Save or update OTP record
    await Otp.findOneAndUpdate(
      { email: normalizedEmail, purpose: "register" },
      {
        email: normalizedEmail,
        phone: cleanPhone,
        purpose: "register",
        otpHash,
        attempts: 0,
        lastSentAt: new Date(),
        expiresAt,
      },
      { upsert: true, new: true }
    );

    res.json({
      message: emailResult.isDev
        ? "Development mode: OTP logged on backend server."
        : "Verification OTP sent to your email address.",
      email: normalizedEmail,
      expiresIn: 600,
      cooldown: 60,
      isDev: emailResult.isDev || false
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────
// 3. VERIFY EMAIL OTP & CREATE ACCOUNT
// ─────────────────────────────────────────
const verifyRegisterOtp = async (req, res) => {
  try {
    const { name, email, phone, password, role, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const cleanPhone = (phone || "").replace(/[\s-]/g, "");

    // Find active OTP record
    const otpRecord = await Otp.findOne({ email: normalizedEmail, purpose: "register" });
    if (!otpRecord) {
      return res.status(400).json({ message: "OTP expired or not found. Please request a new one." });
    }

    if (new Date() > new Date(otpRecord.expiresAt)) {
      await Otp.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({ message: "OTP has expired. Please request a new one." });
    }

    // Check attempts limit (abuse protection)
    if (otpRecord.attempts >= 5) {
      await Otp.deleteOne({ _id: otpRecord._id });
      return res.status(429).json({ message: "Too many failed attempts. Please request a new OTP." });
    }

    // Compare hash
    const incomingHash = crypto.createHash("sha256").update(otp.trim()).digest("hex");
    const isDevFallback = !isEmailConfigured() && process.env.NODE_ENV !== "production" && otp.trim() === "123456";

    if (incomingHash !== otpRecord.otpHash && !isDevFallback) {
      otpRecord.attempts += 1;
      await otpRecord.save();
      const remaining = 5 - otpRecord.attempts;
      return res.status(400).json({
        message: `Invalid OTP. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
      });
    }

    // OTP Verified! Consume and delete the record to prevent reuse
    await Otp.deleteOne({ _id: otpRecord._id });

    // Ensure email is not registered in the meantime
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered. Please login." });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create verified user
    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: cleanPhone || otpRecord.phone,
      role: role || "customer",
      approved: (role || "customer") === "customer",
    });

    // Generate JWT token for auto-login
    const token = jwt.sign(
      { id: newUser._id, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "Email verified and account registered successfully!",
      token,
      role: newUser.role,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────
// 4. LOGIN USER
// ─────────────────────────────────────────
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    if (user.blocked) {
      return res.status(403).json({ message: "Your account has been blocked. Contact support." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      role: user.role,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────
// 5. FORGOT PASSWORD — Request Reset Link
// ─────────────────────────────────────────
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const SAFE_RESPONSE = {
      message: "If that email is registered, a password reset link has been sent."
    };

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      // Do not reveal non-existence
      return res.json(SAFE_RESPONSE);
    }

    // Generate secure 32-byte token
    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

    // Save hashed token with 1-hour expiry
    user.resetToken = hashedToken;
    user.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const resetUrl = `${frontendUrl}/reset-password?token=${rawToken}&email=${encodeURIComponent(normalizedEmail)}`;

    // Deliver email via configured SMTP
    const emailResult = await sendEmail({
      to: normalizedEmail,
      subject: "Password Reset Request — FreshKart Kirana",
      text: `Hello ${user.name}, reset your password using this link (valid for 1 hour): ${resetUrl}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 16px;">
          <h2 style="color: #15803d; margin-top: 0;">FreshKart Kirana</h2>
          <p>Hello ${user.name},</p>
          <p>We received a request to reset your password. Click the button below to choose a new password. This link is valid for <strong>1 hour</strong>.</p>
          <div style="margin: 24px 0;">
            <a href="${resetUrl}" style="background-color: #16a34a; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
              Reset Password
            </a>
          </div>
          <p style="color: #6b7280; font-size: 13px;">If you did not request this, you can safely ignore this email. Your password will not change.</p>
        </div>
      `,
    });

    if (!emailResult.success) {
      return res.status(503).json({
        message: emailResult.error || "Email delivery service unavailable."
      });
    }

    return res.json(SAFE_RESPONSE);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────
// 6. RESET PASSWORD — Consume Token and Update
// ─────────────────────────────────────────
const resetPassword = async (req, res) => {
  try {
    const { token, email, password } = req.body;

    if (!token || !email || !password) {
      return res.status(400).json({ message: "Token, email, and new password are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({
      email: normalizedEmail,
      resetToken: hashedToken,
      resetTokenExpiry: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired reset link. Please request a new one."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    user.password = hashedPassword;
    user.resetToken = null;
    user.resetTokenExpiry = null;
    await user.save();

    res.json({ message: "Password reset successfully. You can now sign in." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────
// 7. GET & UPDATE PROFILE
// ─────────────────────────────────────────
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password -resetToken -resetTokenExpiry");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (name && name.trim()) user.name = name.trim();
    if (phone && phone.trim()) user.phone = phone.replace(/[\s-]/g, "");
    await user.save();

    res.json({
      message: "Profile updated",
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────
// 8. FAVOURITES (WISHLIST)
// ─────────────────────────────────────────
const getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("favorites");
    if (!user) return res.status(404).json({ message: "User not found" });
    const approvedFavorites = (user.favorites || []).filter((p) => p && p.approved);
    res.json(approvedFavorites);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const toggleFavorite = async (req, res) => {
  try {
    const { productId } = req.params;
    const product = await Product.findById(productId);
    if (!product || !product.approved) {
      return res.status(404).json({ message: "Product not found" });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const idx = user.favorites.findIndex((id) => id.toString() === productId);
    let isFavorite;
    if (idx >= 0) {
      user.favorites.splice(idx, 1);
      isFavorite = false;
    } else {
      user.favorites.push(productId);
      isFavorite = true;
    }
    await user.save();

    res.json({
      message: isFavorite ? "Added to favourites" : "Removed from favourites",
      isFavorite,
      favorites: user.favorites,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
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
};
