// server.js
import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
import fs from "fs";

import { blogs, categories, ADMIN, initialBlogs } from "./data.js";

const app = express();
app.use(cors());

// __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// ---------- Persistence helpers ----------
const BLOGS_FILE = path.join(__dirname, "blogs.json");

// Load blogs from JSON file (or write demo blogs if file missing)
function loadBlogsFromFile() {
  try {
    if (fs.existsSync(BLOGS_FILE)) {
      const raw = fs.readFileSync(BLOGS_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Mutate exported blogs array in-place
        blogs.length = 0;
        parsed.forEach((b) => blogs.push(b));
        return;
      }
    }
    // If file missing or empty, save initial demo blogs
    blogs.length = 0;
    initialBlogs.forEach((b) => blogs.push(b));
    saveBlogsToFile();
  } catch (err) {
    console.error("Error loading blogs.json, using initialBlogs:", err);
    blogs.length = 0;
    initialBlogs.forEach((b) => blogs.push(b));
  }
}

function saveBlogsToFile() {
  try {
    fs.writeFileSync(BLOGS_FILE, JSON.stringify(blogs, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving blogs.json:", err);
  }
}

// Load data on server start
loadBlogsFromFile();

// ---------- Multer Setup ----------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "uploads");
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix =
      Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

const upload = multer({ storage });

// Middleware
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ---- Auth ----
app.post("/api/admin/login", (req, res) => {
  const { email, password } = req.body;
  if (email === ADMIN.email && password === ADMIN.password) {
    return res.json({ token: "fake-admin-token" });
  }
  return res.status(401).json({ message: "Invalid credentials" });
});

// ---- Categories ----
app.get("/api/categories", (req, res) => {
  res.json(categories);
});

// ---- Blogs (READ) ----
app.get("/api/blogs", (req, res) => {
  const { category } = req.query;
  if (category) {
    return res.json(blogs.filter((b) => b.category === category));
  }
  res.json(blogs);
});

// ---- Blogs (CREATE) ----
app.post("/api/blogs", upload.single("image"), (req, res) => {
  const { title, content, category } = req.body;

  if (!title || !content || !category || !req.file) {
    return res.status(400).json({
      message:
        "Missing required fields (title, content, category, and image file)",
    });
  }

  const imageUrl = `/uploads/${req.file.filename}`;

  const newBlog = {
    id: blogs.length ? blogs[blogs.length - 1].id + 1 : 1,
    title,
    content,
    category,
    imageUrl,
    createdAt: new Date().toISOString(),
  };

  blogs.push(newBlog);
  saveBlogsToFile(); // persist
  res.status(201).json(newBlog);
});

// ---- Blogs (UPDATE) ----
app.put("/api/blogs/:id", upload.single("image"), (req, res) => {
  const blogId = parseInt(req.params.id, 10);
  const blog = blogs.find((b) => b.id === blogId);

  if (!blog) {
    return res.status(404).json({ message: "Blog not found" });
  }

  const { title, content, category } = req.body;

  if (!title || !content || !category) {
    return res
      .status(400)
      .json({ message: "Missing required fields (title, content, category)" });
  }

  blog.title = title;
  blog.content = content;
  blog.category = category;

  if (req.file) {
    blog.imageUrl = `/uploads/${req.file.filename}`;
  }

  saveBlogsToFile(); // persist
  res.json(blog);
});

// ---- Blogs (DELETE) ----
app.delete("/api/blogs/:id", (req, res) => {
  const blogId = parseInt(req.params.id, 10);
  const index = blogs.findIndex((b) => b.id === blogId);

  if (index === -1) {
    return res.status(404).json({ message: "Blog not found" });
  }

  blogs.splice(index, 1);
  saveBlogsToFile(); // persist
  return res.status(204).send();
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
