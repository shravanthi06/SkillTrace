
const express = require("express");

const {
  startAssessment,
  getMyAssessments,
  getAssessmentById,
  submitAssessment,
} = require("../controllers/assessmentController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All assessment routes require login
router.use(protect);

// Start an assessment
router.post("/", startAssessment);

// Get assessment history
router.get("/", getMyAssessments);

// Submit assessment answers
router.post("/:id/submit", submitAssessment);

// Get a particular assessment
router.get("/:id", getAssessmentById);

module.exports = router;
