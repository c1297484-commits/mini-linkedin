const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/auth");
const { enhanceBio, enhanceCaption, extractSkill } = require("../controllers/aiController");

router.post("/enhance-bio", verifyToken, enhanceBio);
router.post("/enhance-caption", verifyToken, enhanceCaption);
router.post("/extract-skill", verifyToken, extractSkill);

module.exports = router;
