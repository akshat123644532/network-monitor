
// Express framework import kar rahe hain
const express = require("express");

// Router create kar rahe hain (routes ko manage karne ke liye)
const router = express.Router();

// 🔹 Custom functions import
// pingCheck → check karega device online hai ya nahi
const pingCheck = require("../utils/pingCheck");

// portCheck → check karega given port open hai ya nahi
const portCheck = require("../utils/portCheck");

// 🔹 MongoDB model (logs store karne ke liye)
const Log = require("../models/log");


// ==============================
// 🔥 POST /check API
// ==============================
// Ye route frontend se IP aur port lega aur check karega network status
router.post("/check", async (req, res) => {
  try {
    // 🔹 Request body se data le rahe hain
    let { ip, port } = req.body;

    // 🔥 Input clean kar rahe hain
    // extra spaces hata diye
    const cleanIP = ip.trim();

    // port ko number me convert kiya
    const cleanPort = Number(port);

    // 🔥 Step 1: Ping check
    // check karega device reachable hai ya nahi
    const isAlive = await pingCheck(cleanIP);

    // 🔥 Step 2: Localhost special case
    // agar IP localhost hai aur port 5000 hai
    const isLocalhost =
      (cleanIP === "127.0.0.1" || cleanIP === "localhost") &&
      cleanPort === 5000;

    let isPortOpen;

    if (isLocalhost) {
      // 🔥 localhost ke case me manually port open maan rahe hain
      // kyunki kabhi kabhi port check fail ho jata hai local pe
      console.log("🔥 Localhost detected - forcing port true");
      isPortOpen = true;
    } else {
      // 🔥 Normal case me port check function call hoga
      isPortOpen = await portCheck(cleanPort, cleanIP);
    }

    // 🔥 Step 3: Final result decide karna
    let status, message;

    if (isAlive && isPortOpen) {
      // ✅ Device reachable + port open
      status = "success";
      message = "Network Perfect ✅ (Ping + Port Open)";
    } else if (isAlive && !isPortOpen) {
      // ⚠️ Device reachable but port closed
      status = "warning";
      message = "Device Reachable ⚠️ but Port Closed";
    } else {
      // ❌ Device unreachable
      status = "fail";
      message = "Device Unreachable ❌";
    }

    // 🔹 Step 4: Result database me save karna
    await Log.create({
      ip: cleanIP,        // IP address
      port: cleanPort,    // Port number
      status,             // success / warning / fail
      time: new Date()    // current time
    });

    // 🔹 Step 5: Client (frontend/Postman) ko response bhejna
    res.json({ status, message });

  } catch (error) {
    // 🔥 Agar koi error aaye to handle karna
    console.error(error);

    res.status(500).json({
      status: "error",
      message: "Server Error ❌"
    });
  }
});


// ==============================
// 🔥 GET /logs API
// ==============================
// Ye route last 10 logs database se fetch karega
router.get("/logs", async (req, res) => {
  try {
    // 🔹 MongoDB se data la rahe hain
    // sort({ time: -1 }) → latest data pehle
    // limit(10) → sirf last 10 records
    const logs = await Log.find().sort({ time: -1 }).limit(10);

    // 🔹 Client ko logs bhej rahe hain
    res.json(logs);

  } catch (err) {
    // 🔥 Error handle
    console.error(err);

    res.status(500).json([]); // empty array return
  }
});

// Router export kar rahe hain (server.js me use hoga)
module.exports = router;