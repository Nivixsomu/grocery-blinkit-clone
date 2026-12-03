const express = require("express");
const router = express.Router();
const { serviceAreas, allowedPincodes, defaultLocation } = require("../config/serviceArea");

// GET /api/location/serviceable — list serviceable Indian cities & pincodes
router.get("/serviceable", (req, res) => {
  res.json({
    country: "India",
    defaultLocation,
    serviceAreas,
    allowedPincodes,
  });
});

// GET /api/location/check-pincode/:pincode — validate 6-digit Indian PIN code
router.get("/check-pincode/:pincode", (req, res) => {
  const pincode = (req.params.pincode || "").trim();

  if (!/^[1-9][0-9]{5}$/.test(pincode)) {
    return res.status(400).json({
      serviceable: false,
      message: "Please enter a valid 6-digit Indian PIN code.",
    });
  }

  const area = serviceAreas.find((s) => s.pincode === pincode);
  if (!area) {
    return res.json({
      serviceable: false,
      pincode,
      message: `Sorry, we do not deliver to PIN code ${pincode} yet.`,
    });
  }

  return res.json({
    serviceable: true,
    pincode: area.pincode,
    city: area.city,
    state: area.state,
    localities: area.localities,
    message: `Delivery available in ${area.city}, ${area.state} (${area.pincode})`,
  });
});

module.exports = router;

