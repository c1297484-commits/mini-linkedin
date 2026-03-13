const admin = require("../config/firebase");
const User = require("../models/User");

const verifyToken = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!admin) {
    // If Firebase is not configured via env vars, use a mock auth fallback for dev testing
    req.firebaseUID = token || "mock-uid-123";
    req.user = await User.findOne({ firebaseUID: req.firebaseUID });
    return next();
  }

  if (!token) {
    return res.status(401).json({ message: "No API token provided" });
  }

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.firebaseUID = decodedToken.uid;
    req.user = await User.findOne({ firebaseUID: req.firebaseUID });
    next();
  } catch (error) {
    console.error("Auth error:", error);
    res.status(403).json({ message: "Unauthorized token" });
  }
};

module.exports = verifyToken;
