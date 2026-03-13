require("dotenv").config();
const dns = require("dns");
dns.setServers(["8.8.8.8"]);
dns.setDefaultResultOrder("ipv4first");
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/mongo");

const app = express();

const path = require("path");

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the frontend directory
app.use(express.static(path.join(__dirname, "../frontend")));

// Connect to Database
connectDB();

const userRoutes = require("./routes/users");
const postRoutes = require("./routes/posts");
const aiRoutes = require("./routes/ai");

// Setup Routes
app.use("/users", userRoutes);
app.use("/posts", postRoutes);
app.use("/ai", aiRoutes);

app.get("/health", (req, res) => {
  res.json({ 
    status: "Backend is running", 
    time: new Date().toISOString() 
  });
});

app.get("/db-status", async (req, res) => {
  const mongoose = require("mongoose");
  const state = mongoose.connection.readyState;
  const states = ["disconnected", "connected", "connecting", "disconnecting"];
  res.json({ 
    state: states[state] || "unknown",
    connected: state === 1
  });
});

// Root route serves the frontend
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// Force reload to pick up .env changes
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
