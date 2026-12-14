
const express = require("express");

const { getQuestions } = require("../controllers/questionController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All question routes require login
router.use(protect);

// Get randomized questions for a skill
router.get("/:skillId", getQuestions);

module.exports = router;
