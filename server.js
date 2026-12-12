require("dotenv").config();

const express = require("express");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const nodemailer = require("nodemailer");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));
console.log("Email configuration:", {
  SMTP_HOST: !!process.env.SMTP_HOST,
  SMTP_PORT: !!process.env.SMTP_PORT,
  SMTP_USER: !!process.env.SMTP_USER,
  SMTP_PASS: !!process.env.SMTP_PASS,
  CONTACT_TO: !!process.env.CONTACT_TO,
  CONTACT_FROM: !!process.env.CONTACT_FROM,
});

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
        upgradeInsecureRequests: null,
      },
    },
  }),
);
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many messages sent. Please try again later." },
});

app.post("/api/contact", contactLimiter, async (req, res) => {
  const { name, email, subject = "", message } = req.body || {};
  console.log("Received form data:", req.body);

  console.log("Validation check:", {
    nameValid:
      typeof name === "string" && name.trim().length >= 2 && name.length <= 80,
    emailValid:
      typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    subjectValid: typeof subject === "string" && subject.length <= 120,
    messageValid:
      typeof message === "string" &&
      message.trim().length >= 5 &&
      message.length <= 3000,
  });
  if (
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.length > 80 ||
    typeof email !== "string" ||
    email.length > 120 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof subject !== "string" ||
    subject.length > 120 ||
    typeof message !== "string" ||
    message.trim().length < 5 ||
    message.length > 3000
  ) {
    return res
      .status(400)
      .json({ message: "Please check your details and try again." });
  }

  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USER,
    SMTP_PASS,
    CONTACT_TO,
    CONTACT_FROM,
  } = process.env;
  if (
    !SMTP_HOST ||
    !SMTP_PORT ||
    !SMTP_USER ||
    !SMTP_PASS ||
    !CONTACT_TO ||
    !CONTACT_FROM
  ) {
    return res.status(503).json({
      message:
        "The contact inbox is not configured yet. Please email me directly using the address shown on this page.",
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    await transporter.verify();
    console.log("Gmail SMTP connection successful!");
    await transporter.sendMail({
      from: CONTACT_FROM,
      to: CONTACT_TO,
      replyTo: email,
      subject: `Portfolio contact: ${subject.trim() || "New message"} — ${name.trim()}`,
      text: `Name: ${name.trim()}\nEmail: ${email}\nSubject: ${subject.trim() || "(not provided)"}\n\n${message.trim()}`,
    });

    return res
      .status(200)
      .json({ message: "Thank you! Your message has been sent successfully." });
  } catch (error) {
    console.error("Contact email error:", error.message);
    return res.status(500).json({
      message: "Sorry, your message could not be sent. Please try again later.",
    });
  }
});

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Portfolio server running on port ${PORT}`);
});
