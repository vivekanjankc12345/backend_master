// utils/email.js
import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

export const sendEmail = async (to, subject, html) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    const error = new Error("Email credentials missing");
    console.warn("Email not configured — skipping sendEmail");
    return { ok: false, skipped: true, error };
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      html,
    });
    console.log("📨 Email sent to:", to);
    return { ok: true };
  } catch (err) {
    console.warn("Email send failed:", err.message);
    return { ok: false, error: err };
  }
};
