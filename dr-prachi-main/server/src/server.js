import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import nodemailer from "nodemailer";
import slugify from "slugify";

const app = express();
const port = process.env.PORT || 5000;
const production = process.env.NODE_ENV === "production";
const jwtSecret =
  process.env.JWT_SECRET || (!production && "development-secret-change-me");
const clientOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (production) {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required in production");
  }
  if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters in production");
  }
  if (!clientOrigins.length) {
    throw new Error("CLIENT_URL must contain the deployed frontend origin");
  }
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required in production");
  }
  if (process.env.ADMIN_PASSWORD.length < 12) {
    throw new Error("ADMIN_PASSWORD must be at least 12 characters");
  }
  if (
    !process.env.SMTP_HOST ||
    !process.env.SMTP_USER ||
    !process.env.SMTP_PASSWORD ||
    !process.env.CONTACT_TO ||
    !process.env.CONTACT_FROM
  ) {
    throw new Error("SMTP and contact email settings are required in production");
  }
}

for (const origin of clientOrigins) {
  const parsedOrigin = new URL(origin);
  if (
    parsedOrigin.origin !== origin ||
    (production && parsedOrigin.protocol !== "https:")
  ) {
    throw new Error(`CLIENT_URL must contain HTTPS origins without paths: ${origin}`);
  }
}

const allowedOrigins = new Set(clientOrigins);
if (!production) {
  allowedOrigins.add("http://localhost:5173");
  allowedOrigins.add("http://127.0.0.1:5173");
}
const cookieOptions = {
  httpOnly: true,
  sameSite: production ? "none" : "lax",
  secure: production,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};
const smtpPort = Number(process.env.SMTP_PORT || 587);
if (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535) {
  throw new Error("SMTP_PORT must be a valid TCP port");
}
const emailTransport =
  process.env.SMTP_HOST &&
  process.env.SMTP_USER &&
  process.env.SMTP_PASSWORD &&
  process.env.CONTACT_TO &&
  process.env.CONTACT_FROM
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: smtpPort,
        secure: process.env.SMTP_SECURE === "true" || smtpPort === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        },
      })
    : null;
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      return callback(new Error("Origin not allowed"));
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["author", "admin"], default: "author" },
  },
  { timestamps: true },
);
const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, unique: true },
    metaTitle: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    keywords: { type: String, default: "" },
    category: { type: String, required: true },
    excerpt: { type: String, required: true },
    content: { type: String, default: "" },
    image: { type: String, default: "" },
    imageAlt: { type: String, default: "" },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "published",
    },
    deletedAt: { type: Date, default: null },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);
const User = mongoose.model("User", userSchema);
const Post = mongoose.model("Post", postSchema);
const memoryUsers = [];
memoryUsers.push({
  _id: "admin-demo",
  name: "Clinic Admin",
  email: "admin@aarogyacare.com",
  passwordHash: await bcrypt.hash("clinic123", 12),
  role: "admin",
});
const memoryPosts = [
  {
    _id: "seed-1",
    title: "How often should you get a health check-up?",
    slug: "health-check-up-guide",
    category: "Wellness",
    excerpt:
      "A practical guide to making preventive care part of your routine.",
    content:
      "Preventive care is a simple way to stay informed about your health.",
  },
  {
    _id: "seed-2",
    title: "Building a healthier plate, one meal at a time",
    slug: "building-a-healthier-plate",
    category: "Nutrition",
    excerpt:
      "Easy ways to make everyday meals more balanced without overthinking them.",
    content: "Small, consistent choices can make everyday meals more balanced.",
  },
  {
    _id: "seed-3",
    title: "Simple habits that support better sleep",
    slug: "simple-sleep-habits",
    category: "Mind & body",
    excerpt:
      "Small changes that can help your body settle into a calmer rhythm.",
    content: "A calming evening routine can support better rest.",
  },
];
let mongoReady = false;
if (!production) {
  mongoose
    .connect(process.env.MONGO_URI || "")
    .then(() => {
      mongoReady = true;
      console.log("MongoDB connected");
    })
    .catch(() =>
      console.log("MongoDB unavailable — using development memory mode"),
    );
}

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});
const signToken = (user) =>
  jwt.sign({ id: String(user._id), role: user.role }, jwtSecret, {
    expiresIn: "7d",
  });
function auth(req, res, next) {
  try {
    const token = req.cookies.aarogya_token;
    if (!token) return res.status(401).json({ message: "Please login first" });
    req.user = jwt.verify(token, jwtSecret);
    next();
  } catch {
    return res.status(401).json({ message: "Your session has expired" });
  }
}
function adminOnly(req, res, next) {
  if (req.user.role !== "admin")
    return res
      .status(403)
      .json({ message: "Sirf admin blog manage kar sakta hai" });
  next();
}
function slug(value) {
  return (
    slugify(value, { lower: true, strict: true }) +
    "-" +
    Date.now().toString().slice(-5)
  );
}
function normalizeSlug(value) {
  return slugify(value || "", { lower: true, strict: true });
}

app.get("/api/health", (_, res) =>
  res.json({ ok: true, database: mongoReady ? "mongodb" : "memory" }),
);
app.post("/api/contact", async (req, res) => {
  const body = req.body || {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const reason =
    typeof body.reason === "string" ? body.reason.trim() : "";
  const message =
    typeof body.message === "string" ? body.message.trim() : "";

  if (
    !name ||
    name.length > 120 ||
    !phone ||
    phone.length > 30 ||
    email.length > 254 ||
    (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
    reason.length > 120 ||
    message.length > 3000
  ) {
    return res.status(400).json({ message: "Please check your enquiry details" });
  }
  if (!emailTransport) {
    return res.status(503).json({
      message: "Enquiry email is not configured. Please contact the clinic directly.",
    });
  }

  try {
    await emailTransport.sendMail({
      from: process.env.CONTACT_FROM,
      to: process.env.CONTACT_TO,
      replyTo: email || undefined,
      subject: "New appointment enquiry",
      text: [
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Email: ${email || "Not provided"}`,
        `Reason: ${reason || "Not provided"}`,
        `Message: ${message || "Not provided"}`,
      ].join("\n"),
    });
  } catch (error) {
    console.error("Contact email delivery failed:", error.message);
    return res.status(502).json({
      message: "We could not send your enquiry. Please try again or call the clinic.",
    });
  }
  res.status(202).json({ ok: true });
});
app.post("/api/auth/signup", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 8)
    return res
      .status(400)
      .json({
        message:
          "Name, valid email aur minimum 8 character password required hai",
      });
  const normalized = email.toLowerCase();
  const exists = mongoReady
    ? await User.findOne({ email: normalized })
    : memoryUsers.find((user) => user.email === normalized);
  if (exists)
    return res.status(409).json({ message: "Email already registered hai" });
  const user = mongoReady
    ? await User.create({
        name,
        email: normalized,
        passwordHash: await bcrypt.hash(password, 12),
      })
    : {
        _id: `user-${Date.now()}`,
        name,
        email: normalized,
        passwordHash: await bcrypt.hash(password, 12),
        role: "author",
      };
  if (!mongoReady) memoryUsers.push(user);
  res.cookie("aarogya_token", signToken(user), cookieOptions);
  res.status(201).json({ user: publicUser(user) });
});
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = mongoReady
    ? await User.findOne({ email: email?.toLowerCase() })
    : memoryUsers.find((item) => item.email === email?.toLowerCase());
  if (!user || !(await bcrypt.compare(password || "", user.passwordHash)))
    return res.status(401).json({ message: "Email ya password incorrect hai" });
  res.cookie("aarogya_token", signToken(user), cookieOptions);
  res.json({ user: publicUser(user) });
});
app.post("/api/auth/logout", (_, res) => {
  res.clearCookie("aarogya_token", cookieOptions);
  res.json({ ok: true });
});
app.get("/api/auth/me", auth, async (req, res) => {
  const user = mongoReady
    ? await User.findById(req.user.id)
    : memoryUsers.find((item) => String(item._id) === String(req.user.id));
  if (!user) return res.status(401).json({ message: "User not found" });
  res.json({ user: publicUser(user) });
});
app.get("/api/posts", async (_, res) => {
  const posts = mongoReady
    ? await Post.find({ status: "published", deletedAt: null }).sort({
        createdAt: -1,
      })
    : memoryPosts.filter((post) => post.status !== "draft" && !post.deletedAt);
  res.json({ posts });
});
app.get("/api/posts/manage", auth, adminOnly, async (_, res) => {
  const posts = mongoReady
    ? await Post.find().sort({ createdAt: -1 })
    : memoryPosts;
  res.json({ posts });
});
app.get("/api/posts/:slug", async (req, res) => {
  const post = mongoReady
    ? await Post.findOne({
        slug: req.params.slug,
        status: "published",
        deletedAt: null,
      })
    : memoryPosts.find(
        (item) =>
          item.slug === req.params.slug &&
          item.status !== "draft" &&
          !item.deletedAt,
      );
  if (!post) return res.status(404).json({ message: "Post not found" });
  res.json({ post });
});
app.post("/api/posts", auth, adminOnly, async (req, res) => {
  const {
    title,
    category,
    excerpt,
    content = "",
    status = "published",
    metaTitle = "",
    metaDescription = "",
    keywords = "",
    image = "",
    imageAlt = "",
    slug: submittedSlug = "",
  } = req.body;
  if (!title || !category || !excerpt || !submittedSlug)
    return res
      .status(400)
      .json({ message: "Title, category, excerpt aur permalink required hai" });
  const data = {
    title,
    category,
    excerpt,
    content,
    status,
    metaTitle: metaTitle || title,
    metaDescription: metaDescription || excerpt,
    keywords,
    image,
    imageAlt,
    slug: normalizeSlug(submittedSlug),
    author: req.user.id,
  };
  const post = mongoReady
    ? await Post.create(data)
    : { _id: `post-${Date.now()}`, ...data, createdAt: new Date() };
  if (!mongoReady) memoryPosts.unshift(post);
  res.status(201).json({ post });
});
app.put("/api/posts/:id", auth, adminOnly, async (req, res) => {
  const updates = (({
    title,
    category,
    excerpt,
    content,
    status,
    slug,
    metaTitle,
    metaDescription,
    keywords,
    image,
    imageAlt,
  }) => ({
    title,
    category,
    excerpt,
    content,
    status,
    slug: normalizeSlug(slug),
    metaTitle,
    metaDescription,
    keywords,
    image,
    imageAlt,
  }))(req.body);
  const post = mongoReady
    ? await Post.findByIdAndUpdate(req.params.id, updates, { new: true })
    : memoryPosts.find((item) => item._id === req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  if (!mongoReady) Object.assign(post, updates);
  res.json({ post });
});
app.put("/api/posts/:id", auth, adminOnly, async (req, res) => {
  const updates = (({ title, category, excerpt, content, status }) => ({
    title,
    category,
    excerpt,
    content,
    status,
  }))(req.body);
  const post = mongoReady
    ? await Post.findByIdAndUpdate(req.params.id, updates, { new: true })
    : memoryPosts.find((item) => item._id === req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  if (!mongoReady) Object.assign(post, updates);
  res.json({ post });
});
app.delete("/api/posts/:id", auth, adminOnly, async (req, res) => {
  const post = mongoReady
    ? await Post.findByIdAndUpdate(
        req.params.id,
        { deletedAt: new Date() },
        { new: true },
      )
    : memoryPosts.find((item) => item._id === req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  if (!mongoReady) post.deletedAt = new Date();
  res.json({ ok: true, post });
});
app.post("/api/posts/:id/restore", auth, adminOnly, async (req, res) => {
  const post = mongoReady
    ? await Post.findByIdAndUpdate(
        req.params.id,
        { deletedAt: null },
        { new: true },
      )
    : memoryPosts.find((item) => item._id === req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  if (!mongoReady) post.deletedAt = null;
  res.json({ ok: true, post });
});
async function startServer() {
  if (production) {
    await mongoose.connect(process.env.MONGO_URI);
    mongoReady = true;
    const adminEmail = process.env.ADMIN_EMAIL.trim().toLowerCase();
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: process.env.ADMIN_NAME?.trim() || "Clinic Admin",
        email: adminEmail,
        passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12),
        role: "admin",
      });
    } else if (existingAdmin.role !== "admin") {
      throw new Error(
        "ADMIN_EMAIL belongs to a non-admin account; choose an admin account",
      );
    }
  }
  app.listen(port, () =>
    console.log(`Aarogya API running on port ${port}`),
  );
}

await startServer();
