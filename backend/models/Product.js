const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    brand: { type: String, default: "" },
    unit: { type: String, default: "" },
    mrp: { type: Number },
    description: { type: String },
    image: { type: String }, // image URL
    category: { type: String, required: true },
    price: { type: Number, required: true },
    stock: { type: Number, default: 0 },

    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    approved: {
      type: Boolean,
      default: false   // Admin must approve products later
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
