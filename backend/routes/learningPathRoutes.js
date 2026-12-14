
const express = require("express");

const {
  createLearningPath,
  getMyLearningPaths,
  getLearningPathById,
  updateLearningPath,
  deleteLearningPath,
} = require("../controllers/learningPathController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

// Create a learning path
router.post("/", createLearningPath);

// Get all learning paths
router.get("/", getMyLearningPaths);

// Get one learning path
router.get("/:id", getLearningPathById);

// Update learning path
router.put("/:id", updateLearningPath);

// Delete learning path
router.delete("/:id", deleteLearningPath);

module.exports = router;
