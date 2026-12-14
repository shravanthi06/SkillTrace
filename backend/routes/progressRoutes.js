
const express = require("express");

const {
  getMyProgress,
  getSkillProgress,
  getProgressSummary,
} = require("../controllers/progressController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All progress routes require login
router.use(protect);

// Get overall progress history
router.get("/", getMyProgress);

// Get progress summary
router.get("/summary", getProgressSummary);

// Get progress for a particular skill
router.get("/skill/:skillId", getSkillProgress);

module.exports = router;
