const https = require("https");

/**
 * Send SMS OTP via configured external SMS provider
 * Supports Twilio, Fast2SMS, or safe development fallback.
 */
async function sendSmsOtp(phone, otp) {
  // 1. Twilio Provider
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
    return new Promise((resolve) => {
      const auth = Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString("base64");
      const postData = new URLSearchParams({
        To: phone.startsWith("+") ? phone : `+91${phone}`,
        From: process.env.TWILIO_PHONE_NUMBER,
        Body: `Your Kisan Dukaan / GroceryPro registration OTP is: ${otp}. Valid for 10 minutes. Do not share with anyone.`,
      }).toString();

      const options = {
        hostname: "api.twilio.com",
        path: `/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`,
        method: "POST",
        headers: {
          "Authorization": `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
          "Content-Length": Buffer.byteLength(postData),
        },
      };

      const req = https.request(options, (res) => {
        let data = "";
        res.on("data", (chunk) => { data += chunk; });
        res.on("end", () => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve({ success: true });
          } else {
            console.error("Twilio SMS send error status:", res.statusCode);
            resolve({ success: false, error: "SMS provider rejected message" });
          }
        });
      });

      req.on("error", (err) => {
        console.error("Twilio SMS network error:", err.message);
        resolve({ success: false, error: err.message });
      });

      req.write(postData);
      req.end();
    });
  }

  // 2. Fast2SMS Provider (popular in India)
  if (process.env.FAST2SMS_API_KEY) {
    return new Promise((resolve) => {
      const cleanPhone = phone.replace(/\D/g, "").slice(-10);
      const postData = JSON.stringify({
        route: "otp",
        variables_values: otp,
        numbers: cleanPhone,
      });

      const options = {
        hostname: "www.fast2sms.com",
        path: "/dev/bulkV2",
        method: "POST",
        headers: {
          "authorization": process.env.FAST2SMS_API_KEY,
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(postData),
        },
      };

      const req = https.request(options, (res) => {
        let data = "";
        res.on("data", (chunk) => { data += chunk; });
        res.on("end", () => {
          if (res.statusCode === 200) {
            resolve({ success: true });
          } else {
            console.error("Fast2SMS error status:", res.statusCode);
            resolve({ success: false, error: "SMS provider failed" });
          }
        });
      });

      req.on("error", (err) => {
        console.error("Fast2SMS error:", err.message);
        resolve({ success: false, error: err.message });
      });

      req.write(postData);
      req.end();
    });
  }

  // 3. Safe Development / Local Testing Mode
  if (process.env.NODE_ENV !== "production" || process.env.ALLOW_DEV_OTP === "true" || !process.env.TWILIO_ACCOUNT_SID) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`[DEV MODE] OTP for ${phone.slice(0, 4)}***${phone.slice(-2)} generated.`);
    }
    return { success: true, isDev: true };
  }

  // In production without SMS credentials
  return { success: false, error: "SMS service not configured on server" };
}

module.exports = { sendSmsOtp };
