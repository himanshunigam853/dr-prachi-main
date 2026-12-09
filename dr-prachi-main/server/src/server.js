import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import slugify from "slugify";
import { createClient } from "@supabase/supabase-js";

const app = express();
const port = process.env.PORT || 5000;
const production = process.env.NODE_ENV === "production";
const supabaseUrl = process.env.SUPABASE_URL?.trim();
const supabaseSecretKey = (
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
)?.trim();
const jwtSecret =
  process.env.JWT_SECRET || (!production && "development-secret-change-me");
const clientOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const smtpSettings = [
  process.env.SMTP_HOST,
  process.env.SMTP_USER,
  process.env.SMTP_PASSWORD,
  process.env.CONTACT_TO,
  process.env.CONTACT_FROM,
];
const smtpConfigured = smtpSettings.every(Boolean);
const smtpPartiallyConfigured = smtpSettings.some(Boolean) && !smtpConfigured;

if (!supabaseUrl || !supabaseSecretKey) {
  throw new Error(
    "SUPABASE_URL and SUPABASE_SECRET_KEY are required in server/.env.",
  );
}
if (production) {
  if (!jwtSecret || jwtSecret.length < 32)
    throw new Error("JWT_SECRET must be at least 32 characters in production");
  if (!clientOrigins.length)
    throw new Error("CLIENT_URL must contain the deployed frontend origin");
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD)
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required in production");
  if (process.env.ADMIN_PASSWORD.length < 12)
    throw new Error("ADMIN_PASSWORD must be at least 12 characters");
  if (smtpPartiallyConfigured)
    throw new Error("Provide every SMTP/contact setting or leave all of them empty");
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

const supabase = createClient(supabaseUrl, supabaseSecretKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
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
if (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535)
  throw new Error("SMTP_PORT must be a valid TCP port");
const emailTransport = smtpConfigured
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: smtpPort,
      secure: process.env.SMTP_SECURE === "true" || smtpPort === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
    })
  : null;

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
});
const signToken = (user) =>
  jwt.sign({ id: String(user.id), role: user.role }, jwtSecret, {
    expiresIn: "7d",
  });
const postFromRow = (row) => ({
  _id: row.id,
  id: row.id,
  title: row.title,
  slug: row.slug,
  metaTitle: row.meta_title,
  metaDescription: row.meta_description,
  keywords: row.keywords,
  category: row.category,
  excerpt: row.excerpt,
  content: row.content,
  image: row.image,
  imageAlt: row.image_alt,
  status: row.status,
  deletedAt: row.deleted_at,
  author: row.author_id,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});
const postToRow = (post) => ({
  ...(post.title !== undefined ? { title: post.title } : {}),
  ...(post.category !== undefined ? { category: post.category } : {}),
  ...(post.excerpt !== undefined ? { excerpt: post.excerpt } : {}),
  ...(post.content !== undefined ? { content: post.content } : {}),
  ...(post.status !== undefined ? { status: post.status } : {}),
  ...(post.slug !== undefined ? { slug: normalizeSlug(post.slug) } : {}),
  ...(post.metaTitle !== undefined ? { meta_title: post.metaTitle } : {}),
  ...(post.metaDescription !== undefined
    ? { meta_description: post.metaDescription }
    : {}),
  ...(post.keywords !== undefined ? { keywords: post.keywords } : {}),
  ...(post.image !== undefined ? { image: post.image } : {}),
  ...(post.imageAlt !== undefined ? { image_alt: post.imageAlt } : {}),
  ...(post.author !== undefined ? { author_id: post.author } : {}),
});
const queryError = (res, error, fallback = "Database is unavailable") => {
  console.error("Supabase query failed:", error?.message || error);
  return res.status(503).json({ message: fallback });
};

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
function normalizeSlug(value) {
  return slugify(value || "", { lower: true, strict: true });
}

app.get("/api/health", async (_, res) => {
  const { error } = await supabase.from("inquiries").select("id").limit(1);
  if (error)
    return res.status(503).json({
      ok: false,
      database: "unavailable",
      message: error.message,
    });
  return res.json({ ok: true, database: "supabase" });
});

app.post("/api/contact", async (req, res) => {
  const body = req.body || {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const phoneDigits = phone.replace(/\D/g, "").length;
  if (
    !name || name.length > 120 || !phone || phone.length > 30 ||
    phoneDigits < 7 || phoneDigits > 15 || email.length > 254 ||
    (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
    reason.length > 120 || message.length > 3000
  ) {
    return res.status(400).json({ message: "Please check your enquiry details" });
  }
  const { error } = await supabase
    .from("inquiries")
    .insert({ name, phone, email, reason, message });
  if (error)
    return queryError(res, error, "We could not save your enquiry. Please try again.");

  if (emailTransport) {
    try {
      await emailTransport.sendMail({
        from: process.env.CONTACT_FROM,
        to: process.env.CONTACT_TO,
        replyTo: email || undefined,
        subject: "New appointment enquiry",
        text: [
          `Name: ${name}`, `Phone: ${phone}`, `Email: ${email || "Not provided"}`,
          `Reason: ${reason || "Not provided"}`, `Message: ${message || "Not provided"}`,
        ].join("\n"),
      });
    } catch (error) {
      console.error("Contact email delivery failed:", error.message);
    }
  }
  return res.status(201).json({ ok: true });
});

app.post("/api/auth/signup", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 8)
    return res.status(400).json({
      message: "Name, valid email aur minimum 8 character password required hai",
    });
  const normalized = email.trim().toLowerCase();
  const { data: exists, error: findError } = await supabase
    .from("users").select("id").eq("email", normalized).maybeSingle();
  if (findError) return queryError(res, findError);
  if (exists) return res.status(409).json({ message: "Email already registered hai" });
  const { data: user, error } = await supabase
    .from("users")
    .insert({
      name: name.trim(), email: normalized,
      password_hash: await bcrypt.hash(password, 12), role: "author",
    })
    .select("id,name,email,role").single();
  if (error) return queryError(res, error);
  res.cookie("aarogya_token", signToken(user), cookieOptions);
  return res.status(201).json({ user: publicUser(user) });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const { data: user, error } = await supabase
    .from("users").select("id,name,email,role,password_hash")
    .eq("email", email?.trim().toLowerCase() || "").maybeSingle();
  if (error) return queryError(res, error);
  if (!user || !(await bcrypt.compare(password || "", user.password_hash)))
    return res.status(401).json({ message: "Email ya password incorrect hai" });
  res.cookie("aarogya_token", signToken(user), cookieOptions);
  return res.json({ user: publicUser(user) });
});

app.post("/api/auth/logout", (_, res) => {
  res.clearCookie("aarogya_token", cookieOptions);
  res.json({ ok: true });
});

app.get("/api/auth/me", auth, async (req, res) => {
  const { data: user, error } = await supabase
    .from("users").select("id,name,email,role").eq("id", req.user.id).maybeSingle();
  if (error) return queryError(res, error);
  if (!user) return res.status(401).json({ message: "User not found" });
  return res.json({ user: publicUser(user) });
});

app.get("/api/posts", async (_, res) => {
  const { data, error } = await supabase
    .from("posts").select("*").eq("status", "published")
    .is("deleted_at", null).order("created_at", { ascending: false });
  if (error) return queryError(res, error);
  return res.json({ posts: data.map(postFromRow) });
});

app.get("/api/posts/manage", auth, adminOnly, async (_, res) => {
  const { data, error } = await supabase
    .from("posts").select("*").order("created_at", { ascending: false });
  if (error) return queryError(res, error);
  return res.json({ posts: data.map(postFromRow) });
});

app.get("/api/posts/:slug", async (req, res) => {
  const { data, error } = await supabase
    .from("posts").select("*").eq("slug", req.params.slug)
    .eq("status", "published").is("deleted_at", null).maybeSingle();
  if (error) return queryError(res, error);
  if (!data) return res.status(404).json({ message: "Post not found" });
  return res.json({ post: postFromRow(data) });
});

app.post("/api/posts", auth, adminOnly, async (req, res) => {
  const { title, category, excerpt, slug } = req.body;
  if (!title || !category || !excerpt || !slug)
    return res.status(400).json({
      message: "Title, category, excerpt aur permalink required hai",
    });
  const row = postToRow({ ...req.body, author: req.user.id });
  row.meta_title ||= title;
  row.meta_description ||= excerpt;
  const { data, error } = await supabase
    .from("posts").insert(row).select("*").single();
  if (error) return queryError(res, error, "Post could not be saved");
  return res.status(201).json({ post: postFromRow(data) });
});

app.put("/api/posts/:id", auth, adminOnly, async (req, res) => {
  const { data, error } = await supabase
    .from("posts").update(postToRow(req.body)).eq("id", req.params.id)
    .select("*").maybeSingle();
  if (error) return queryError(res, error, "Post could not be updated");
  if (!data) return res.status(404).json({ message: "Post not found" });
  return res.json({ post: postFromRow(data) });
});

app.delete("/api/posts/:id", auth, adminOnly, async (req, res) => {
  const { data, error } = await supabase
    .from("posts").update({ deleted_at: new Date().toISOString() })
    .eq("id", req.params.id).select("*").maybeSingle();
  if (error) return queryError(res, error, "Post could not be deleted");
  if (!data) return res.status(404).json({ message: "Post not found" });
  return res.json({ ok: true, post: postFromRow(data) });
});

app.post("/api/posts/:id/restore", auth, adminOnly, async (req, res) => {
  const { data, error } = await supabase
    .from("posts").update({ deleted_at: null }).eq("id", req.params.id)
    .select("*").maybeSingle();
  if (error) return queryError(res, error, "Post could not be restored");
  if (!data) return res.status(404).json({ message: "Post not found" });
  return res.json({ ok: true, post: postFromRow(data) });
});

async function seedAdmin() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) return;
  const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
  const { data: existing, error: findError } = await supabase
    .from("users").select("id,role").eq("email", email).maybeSingle();
  if (findError) throw findError;
  if (!existing) {
    const { error } = await supabase.from("users").insert({
      name: process.env.ADMIN_NAME?.trim() || "Clinic Admin", email,
      password_hash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12), role: "admin",
    });
    if (error) throw error;
  } else if (existing.role !== "admin") {
    throw new Error("ADMIN_EMAIL belongs to a non-admin account");
  }
}

async function startServer() {
  const { error } = await supabase.from("inquiries").select("id").limit(1);
  if (error) {
    console.error("Supabase connection failed:", error.message);
    throw new Error(
      "Supabase connection failed. Run the SQL migration and verify server/.env.",
    );
  }
  await seedAdmin();
  console.log("Supabase connected");
  app.listen(port, () => console.log(`Aarogya API running on port ${port}`));
}

await startServer();
