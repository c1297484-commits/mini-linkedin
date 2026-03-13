const express = require("express");
const router = express.Router();
const { createUser, getUsers, getUserById, updateUser } = require("../controllers/userController");
const verifyToken = require("../middleware/auth");

router.post("/create", createUser);
router.get("/", getUsers);
router.get("/:id", getUserById);
router.put("/:id", verifyToken, updateUser);

module.exports = router;
