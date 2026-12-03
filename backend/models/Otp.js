const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      index: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      index: true,
    },
    purpose: {
      type: String,
      enum: ["register", "delivery"],
      default: "register",
      index: true,
    },
    otpHash: {
      type: String,
      required: true,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    lastSentAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // TTL index auto-deletes document at expiresAt
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Otp", otpSchema);
