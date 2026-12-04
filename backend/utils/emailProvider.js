const nodemailer = require("nodemailer");

function isEmailConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS
  );
}

function createTransporter() {
  const port = parseInt(process.env.SMTP_PORT, 10) || 587;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

/**
 * Send transactional email via configured SMTP provider.
 * In development without SMTP credentials, logs to server console only.
 * In production without SMTP credentials, returns { success: false }.
 */
async function sendEmail({ to, subject, html, text }) {
  if (isEmailConfigured()) {
    try {
      const transporter = createTransporter();
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || `"FreshKart Kirana" <${process.env.SMTP_USER}>`,
        to,
        subject,
        html,
        text,
      });
      return { success: true, isDev: false };
    } catch (err) {
      console.error("Email delivery error:", err.message);
      return { success: false, error: "Failed to send email. Please check SMTP configuration." };
    }
  }

  if (process.env.NODE_ENV !== "production") {
    console.log(`\n[DEV EMAIL FALLBACK] To: ${to} | Subject: ${subject}`);
    if (text) console.log(`[DEV EMAIL BODY] ${text}\n`);
    return { success: true, isDev: true };
  }

  return {
    success: false,
    error: "Email delivery service is not configured on this server.",
  };
}

async function sendRegistrationOtpEmail(email, name, otp) {
  return sendEmail({
    to: email,
    subject: "Verify Your Email — FreshKart Kirana",
    text: `Hello ${name}, your FreshKart Kirana registration OTP is ${otp}. Valid for 10 minutes. Do not share this code with anyone.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 16px;">
        <h2 style="color: #16a34a; margin-top: 0;">FreshKart Kirana</h2>
        <p>Hello <strong>${name}</strong>,</p>
        <p>Use the verification code below to complete your registration. This OTP is valid for <strong>10 minutes</strong>.</p>
        <div style="margin: 24px 0; text-align: center;">
          <span style="display: inline-block; background-color: #f0fdf4; border: 1px solid #bbf7d0; color: #15803d; font-size: 28px; font-weight: bold; letter-spacing: 6px; padding: 14px 28px; border-radius: 12px;">
            ${otp}
          </span>
        </div>
        <p style="color: #6b7280; font-size: 13px;">Do not share this OTP with anyone. If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  });
}

async function sendDeliveryOtpEmail(email, customerName, orderId, otp) {
  const shortId = orderId.toString().slice(-6).toUpperCase();
  return sendEmail({
    to: email,
    subject: `Delivery Verification OTP for Order #${shortId} — FreshKart Kirana`,
    text: `Hello ${customerName}, our delivery partner has arrived with Order #${shortId}. Share this Delivery OTP to confirm receipt: ${otp}. Valid for 10 minutes.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 16px;">
        <h2 style="color: #16a34a; margin-top: 0;">FreshKart Kirana — Delivery Arrived</h2>
        <p>Hello <strong>${customerName}</strong>,</p>
        <p>Our delivery partner has reached your location with <strong>Order #${shortId}</strong>.</p>
        <p>Please share the following Delivery OTP with the delivery partner only after receiving your groceries:</p>
        <div style="margin: 24px 0; text-align: center;">
          <span style="display: inline-block; background-color: #f0fdf4; border: 1px solid #bbf7d0; color: #15803d; font-size: 28px; font-weight: bold; letter-spacing: 6px; padding: 14px 28px; border-radius: 12px;">
            ${otp}
          </span>
        </div>
        <p style="color: #6b7280; font-size: 13px;">This OTP is valid for <strong>10 minutes</strong> and can only be used once for Order #${shortId}.</p>
      </div>
    `,
  });
}

module.exports = {
  isEmailConfigured,
  sendEmail,
  sendRegistrationOtpEmail,
  sendDeliveryOtpEmail,
};

