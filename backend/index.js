const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const User = require("./models/user.js");
const Todo = require("./models/todo.js");
const authMiddleware = require("./middleware/Auth.js");

const app = express();

// ✅ Improved CORS configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: false,
};

app.use(cors(corsOptions));
app.use(express.json());

// ✅ Email validation regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

mongoose
  .connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => {
    console.error("❌ MongoDB Error:", err.message);
    console.error("Make sure MongoDB is running on:", process.env.MONGO_URI);
  });

// POST /register
app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    // ✅ Better validation
    if (!name || !email || !password)
      return res.status(400).json({ error: "All fields are required." });
    
    const nameStr = String(name).trim();
    const emailStr = String(email).trim().toLowerCase();
    const passwordStr = String(password);
    
    if (nameStr.length < 2)
      return res.status(400).json({ error: "Name must be at least 2 characters." });
    
    if (!emailRegex.test(emailStr))
      return res.status(400).json({ error: "Please enter a valid email address." });
    
    if (passwordStr.length < 6)
      return res.status(400).json({ error: "Password must be at least 6 characters." });

    const existing = await User.findOne({ email: emailStr });
    if (existing)
      return res.status(409).json({ error: "This email is already registered." });

    const hashedPassword = await bcrypt.hash(passwordStr, 10);
    const newUser = new User({ 
      name: nameStr, 
      email: emailStr, 
      password: hashedPassword 
    });
    await newUser.save();

    res.status(201).json({ message: "User registered successfully. Please log in." });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Registration failed. Please try again." });
  }
});

// POST /login
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // ✅ Better validation
    if (!email || !password)
      return res.status(400).json({ error: "Email and password are required." });

    const emailStr = String(email).trim().toLowerCase();
    const passwordStr = String(password);

    if (!emailRegex.test(emailStr))
      return res.status(400).json({ error: "Please enter a valid email address." });

    const user = await User.findOne({ email: emailStr });
    if (!user)
      return res.status(401).json({ error: "Invalid email or password." });

    const isMatch = await bcrypt.compare(passwordStr, user.password);
    if (!isMatch)
      return res.status(401).json({ error: "Invalid email or password." });

    const token = jwt.sign(
      { id: user._id, name: user.name, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Login failed. Please try again." });
  }
});

// GET /profile  — protected route
app.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ error: "User not found." });
    res.json(user);
  } catch (err) {
    console.error("Profile error:", err);
    res.status(500).json({ error: "Failed to fetch profile." });
  }
});

// ============ TODO CRUD OPERATIONS ============

// GET /todos — Get all todos for authenticated user
app.get("/todos", authMiddleware, async (req, res) => {
  try {
    const todos = await Todo.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(todos);
  } catch (err) {
    console.error("Get todos error:", err);
    res.status(500).json({ error: "Failed to fetch todos." });
  }
});

// GET /todos/:id — Get specific todo
app.get("/todos/:id", authMiddleware, async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);
    if (!todo) return res.status(404).json({ error: "Todo not found." });
    if (todo.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Unauthorized access." });
    }
    res.json(todo);
  } catch (err) {
    console.error("Get todo error:", err);
    res.status(500).json({ error: "Failed to fetch todo." });
  }
});

// POST /todos — Create new todo
app.post("/todos", authMiddleware, async (req, res) => {
  try {
    const { title, description, priority, dueDate } = req.body;

    if (!title || title.trim() === "") {
      return res.status(400).json({ error: "Title is required." });
    }

    const newTodo = new Todo({
      userId: req.user.id,
      title: title.trim(),
      description: description ? description.trim() : "",
      priority: priority || "medium",
      dueDate: dueDate ? new Date(dueDate) : null,
    });

    await newTodo.save();
    res.status(201).json(newTodo);
  } catch (err) {
    console.error("Create todo error:", err);
    res.status(500).json({ error: "Failed to create todo." });
  }
});

// PUT /todos/:id — Update todo
app.put("/todos/:id", authMiddleware, async (req, res) => {
  try {
    const { title, description, completed, priority, dueDate } = req.body;

    const todo = await Todo.findById(req.params.id);
    if (!todo) return res.status(404).json({ error: "Todo not found." });
    if (todo.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Unauthorized access." });
    }

    if (title !== undefined) todo.title = title.trim();
    if (description !== undefined) todo.description = description.trim();
    if (completed !== undefined) todo.completed = completed;
    if (priority !== undefined) todo.priority = priority;
    if (dueDate !== undefined) todo.dueDate = dueDate ? new Date(dueDate) : null;

    await todo.save();
    res.json(todo);
  } catch (err) {
    console.error("Update todo error:", err);
    res.status(500).json({ error: "Failed to update todo." });
  }
});

// DELETE /todos/:id — Delete todo
app.delete("/todos/:id", authMiddleware, async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);
    if (!todo) return res.status(404).json({ error: "Todo not found." });
    if (todo.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Unauthorized access." });
    }

    await Todo.deleteOne({ _id: req.params.id });
    res.json({ message: "Todo deleted successfully." });
  } catch (err) {
    console.error("Delete todo error:", err);
    res.status(500).json({ error: "Failed to delete todo." });
  }
});

// ✅ Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ✅ Error handling for undefined routes
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found." });
});

const PORT = process.env.PORT || 9500;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));