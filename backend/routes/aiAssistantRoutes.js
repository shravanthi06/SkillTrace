
const express = require("express");

const {
  chatWithAI,
} = require("../controllers/aiAssistantController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// AI Assistant requires login
router.use(protect);

// Send a message to AI
router.post("/chat", chatWithAI);

module.exports = router;
