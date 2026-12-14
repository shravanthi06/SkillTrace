
const express = require("express");

const {
  getProfile,
  updateProfile,
  changePassword,
} = require("../controllers/profileController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All profile routes require login
router.use(protect);

// View profile
router.get("/", getProfile);

// Update profile
router.put("/", updateProfile);

// Change password
router.put("/change-password", changePassword);

module.exports = router;
