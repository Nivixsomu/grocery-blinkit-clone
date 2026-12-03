const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const crypto = require("crypto");

const protect = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");
const User = require("../models/User");
const Address = require("../models/Address");

const { allowedPincodes } = require("../config/serviceArea");
const { sendDeliveryOtpEmail, isEmailConfigured } = require("../utils/emailProvider");

// ================= ADMIN: Get all orders =================
router.get("/all", protect, allowRoles("admin"), async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("assignedDeliveryAgent", "name email phone")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ================= PLACE ORDER (customer) =================
router.post("/place", protect, allowRoles("customer"), async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { addressId, paymentMethod } = req.body;
    const userId = req.user.id;

    // 1️⃣ Load cart
    const cart = await Cart.findOne({ user: userId })
      .populate("items.product")
      .session(session);

    if (!cart || cart.items.length === 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "Cart is empty" });
    }

    // 2️⃣ Load address
    const address = await Address.findById(addressId).session(session);
    if (!address) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "Invalid address" });
    }

    // 🚫 LOCATION RESTRICTION (ISSUE 3 FIX)
    if (!allowedPincodes.includes(address.pincode)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(403).json({
        message: "Sorry, we do not deliver to this area yet"
      });
    }

    // 3️⃣ Build order items + stock check
    const orderItems = [];
    for (const ci of cart.items) {
      const prod = await Product.findById(ci.product._id).session(session);

      if (!prod || !prod.approved) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({ message: `${prod?.name} not available` });
      }

      if (prod.stock < ci.quantity) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ message: `Insufficient stock for ${prod.name}` });
      }

      prod.stock -= ci.quantity;
      await prod.save({ session });

      orderItems.push({
        product: prod._id,
        vendor: prod.vendor,
        name: prod.name,
        price: prod.price,
        quantity: ci.quantity
      });
    }

    // 4️⃣ Create order
    const totalAmount = cart.items.reduce(
      (t, it) => t + it.quantity * it.priceAtPurchase,
      0
    );

    const order = await Order.create(
      [
        {
          user: userId,
          items: orderItems,
          address: {
            street: address.street,
            city: address.city,
            pincode: address.pincode,
            phone: address.phone,
            label: address.label
          },
          totalAmount,
          paymentMethod: paymentMethod === "stripe" ? "stripe" : "cod",
          paymentStatus: "pending",
          orderStatus: "pending"
        }
      ],
      { session }
    );

    // 5️⃣ Clear cart
    cart.items = [];
    cart.totalAmount = 0;
    await cart.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({ message: "Order placed", order: order[0] });

  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ message: err.message });
  }
});

// ================= CUSTOMER ORDERS =================
router.get("/my-orders", protect, allowRoles("customer"), async (req, res) => {
  const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json(orders);
});

// ================= VENDOR ORDERS =================
router.get("/vendor", protect, allowRoles("vendor"), async (req, res) => {
  const orders = await Order.find({ "items.vendor": req.user.id }).sort({ createdAt: -1 });
  res.json(orders);
});

// ================= ADMIN: Assign delivery =================
router.put("/assign-delivery/:orderId", protect, allowRoles("admin"), async (req, res) => {
  try {
    const { deliveryAgentId } = req.body;

    const agent = await User.findById(deliveryAgentId);
    if (!agent || agent.role !== "delivery") {
      return res.status(400).json({ message: "Invalid delivery agent" });
    }

    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.assignedDeliveryAgent = agent._id;
    order.deliveryOtp = null;
    order.deliveryOtpHash = null;
    order.deliveryOtpExpiresAt = null;
    order.deliveryOtpAttempts = 0;
    order.deliveryOtpLastSentAt = null;
    order.orderStatus = "confirmed";

    await order.save();

    res.json({ message: "Delivery assigned", order });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ================= DELIVERY: Reached Customer (Send Email OTP) =================
router.post("/delivery/reached-customer/:orderId", protect, allowRoles("delivery"), async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (!order.assignedDeliveryAgent || order.assignedDeliveryAgent.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not your assigned order" });
    }

    if (!["picked", "out_for_delivery"].includes(order.orderStatus)) {
      return res.status(400).json({ message: "Order must be picked or out for delivery first" });
    }

    // 60-second resend cooldown
    if (order.deliveryOtpLastSentAt) {
      const elapsedSec = Math.floor((Date.now() - new Date(order.deliveryOtpLastSentAt).getTime()) / 1000);
      if (elapsedSec < 60) {
        return res.status(429).json({
          message: `Please wait ${60 - elapsedSec} seconds before resending delivery OTP.`,
          cooldownRemaining: 60 - elapsedSec,
        });
      }
    }

    const customer = await User.findById(order.user);
    if (!customer || !customer.email) {
      return res.status(404).json({ message: "Customer email not found for this order" });
    }

    const rawOtp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = crypto.createHash("sha256").update(rawOtp).digest("hex");

    const emailResult = await sendDeliveryOtpEmail(customer.email, customer.name || "Customer", order._id, rawOtp);
    if (!emailResult.success) {
      return res.status(503).json({
        message: emailResult.error || "Failed to send delivery OTP email. Please try again."
      });
    }

    order.orderStatus = "out_for_delivery";
    order.deliveryOtpHash = otpHash;
    order.deliveryOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    order.deliveryOtpAttempts = 0;
    order.deliveryOtpLastSentAt = new Date();
    await order.save();

    res.json({
      message: emailResult.isDev
        ? "Development mode: Delivery OTP logged on backend server."
        : `Delivery OTP sent to customer's registered email.`,
      cooldown: 60,
      expiresIn: 600,
      isDev: emailResult.isDev || false,
      order,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ================= DELIVERY: Update status =================
router.put("/delivery/update-status/:orderId", protect, allowRoles("delivery"), async (req, res) => {
  try {
    const { status, otp } = req.body;
    const order = await Order.findById(req.params.orderId);

    if (!order) return res.status(404).json({ message: "Order not found" });

    if (!order.assignedDeliveryAgent || order.assignedDeliveryAgent.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not your order" });
    }

    if (order.orderStatus === "delivered") {
      return res.status(400).json({ message: "Order is already delivered" });
    }

    if (status === "delivered") {
      if (!order.deliveryOtpHash) {
        return res.status(400).json({
          message: "Please click 'Reached Customer' first to send the delivery OTP to the customer."
        });
      }

      if (!otp || !otp.toString().trim()) {
        return res.status(400).json({ message: "Delivery OTP is required" });
      }

      if (order.deliveryOtpExpiresAt && new Date() > new Date(order.deliveryOtpExpiresAt)) {
        order.deliveryOtpHash = null;
        order.deliveryOtpExpiresAt = null;
        await order.save();
        return res.status(400).json({ message: "Delivery OTP has expired. Please resend a new OTP." });
      }

      if ((order.deliveryOtpAttempts || 0) >= 5) {
        order.deliveryOtpHash = null;
        order.deliveryOtpExpiresAt = null;
        await order.save();
        return res.status(429).json({ message: "Too many incorrect attempts. Please request a new delivery OTP." });
      }

      const incomingHash = crypto.createHash("sha256").update(otp.toString().trim()).digest("hex");
      const isDevFallback = !isEmailConfigured() && process.env.NODE_ENV !== "production" && otp.toString().trim() === "123456";

      if (incomingHash !== order.deliveryOtpHash && !isDevFallback) {
        order.deliveryOtpAttempts = (order.deliveryOtpAttempts || 0) + 1;
        await order.save();
        const remaining = 5 - order.deliveryOtpAttempts;
        return res.status(400).json({
          message: `Invalid delivery OTP. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
        });
      }

      // Valid OTP: mark delivered & clear OTP to prevent reuse
      order.orderStatus = "delivered";
      order.deliveredAt = new Date();
      order.deliveryOtpHash = null;
      order.deliveryOtpExpiresAt = null;
      order.deliveryOtpAttempts = 0;
      order.deliveryOtp = null;
      if (order.paymentMethod === "cod" || !order.paymentMethod) {
        order.paymentStatus = "paid";
      }
    } else if (["picked", "out_for_delivery"].includes(status)) {
      order.orderStatus = status;
    } else {
      return res.status(400).json({ message: "Invalid delivery status transition" });
    }

    await order.save();
    res.json({ message: "Status updated", order });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ================= DELIVERY: My orders =================
router.get("/delivery/my-orders", protect, allowRoles("delivery"), async (req, res) => {
  const orders = await Order.find({ assignedDeliveryAgent: req.user.id }).sort({ createdAt: -1 });
  res.json(orders);
});

module.exports = router;
