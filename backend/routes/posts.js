const express = require("express");
const router = express.Router();
const multer = require("multer");
const { createPost, getPosts, likePost, commentPost } = require("../controllers/postController");
const verifyToken = require("../middleware/auth");

// Configure local storage for Multer
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage: storage });

const fs = require('fs');
if (!fs.existsSync('uploads')){
    fs.mkdirSync('uploads');
}

router.post("/", verifyToken, upload.single("image"), createPost);
router.get("/", getPosts); // Public feed
router.post("/:id/like", verifyToken, likePost);
router.post("/:id/comment", verifyToken, commentPost);

module.exports = router;
