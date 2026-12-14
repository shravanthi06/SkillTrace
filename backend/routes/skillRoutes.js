
const express = require("express");

const {
  createSkill,
  getMySkills,
  updateSkill,
  deleteSkill,
} = require("../controllers/skillController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All skill routes require login
router.use(protect);

// Add a skill
router.post("/", createSkill);

// Get logged-in student's skills
router.get("/", getMySkills);

// Update a skill
router.put("/:id", updateSkill);

// Delete a skill
router.delete("/:id", deleteSkill);

module.exports = router;
