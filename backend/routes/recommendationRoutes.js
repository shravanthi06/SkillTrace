
const express = require("express");

const {
  getRecommendations,
} = require("../controllers/recommendationController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Recommendations require login
router.use(protect);

// Generate personalized recommendations
router.get("/", getRecommendations);

module.exports = router;
