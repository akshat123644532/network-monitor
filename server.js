const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path"); // frontend serve ke liye

const app = express();

// ==============================
// Middleware
// ==============================
app.use(cors());
app.use(express.json());

// ==============================
// MongoDB connection
// ==============================
mongoose.connect("mongodb://127.0.0.1:27017/networkDB")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

// ==============================
// API Routes
// ==============================
const networkRoutes = require("./routes/networkRoutes");
app.use("/api/network", networkRoutes);

// ==============================
// Serve frontend (static files)
// ==============================
app.use(express.static(path.join(__dirname, "../forntent")));

// Catch-all for frontend routing (Express 5 compatible)
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, "../forntent/index.html"));
});

// ==============================
// Start Server
// ==============================
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));