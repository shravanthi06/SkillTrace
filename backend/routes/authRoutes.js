
const express = require("express");

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

const router = express.Router();

// Student Registration
router.post("/register", registerUser);

// Student Login
router.post("/login", loginUser);

module.exports = router;
