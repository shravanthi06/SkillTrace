
const mongoose = require("mongoose");
const Question = require("../models/Question");
const Skill = require("../models/Skill");

// Get questions for a selected skill
const getQuestions = async (req, res) => {
  try {
    const { skillId } = req.params;
    const { difficulty = "Beginner", limit = 10 } = req.query;

    if (!mongoose.isValidObjectId(skillId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid skill ID",
      });
    }

    if (!["Beginner", "Intermediate", "Advanced"].includes(difficulty)) {
      return res.status(400).json({
        success: false,
        message: "Invalid difficulty level",
      });
    }

    const questionLimit = Number(limit);

    if (
      !Number.isInteger(questionLimit) ||
      questionLimit < 1 ||
      questionLimit > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Question limit must be between 1 and 50",
      });
    }

    // Verify that this skill belongs to the logged-in student
    const skill = await Skill.findOne({
      _id: skillId,
      user: req.user._id,
    });

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Skill not found",
      });
    }

    // Fetch questions from the shared question bank
    const questions = await Question.aggregate([
      {
        $match: {
          skillName: {
            $regex: `^${skill.skillName.replace(
              /[.*+?^${}()|[\]\\]/g,
              "\\$&"
            )}$`,
            $options: "i",
          },
          difficulty,
          isActive: true,
        },
      },
      {
        $sample: {
          size: questionLimit,
        },
      },
      {
        $project: {
          correctAnswer: 0,
          explanation: 0,
        },
      },
    ]);

    if (questions.length < questionLimit) {
      return res.status(400).json({
        success: false,
        message: `Only ${questions.length} questions are available. Please add more questions.`,
      });
    }

    return res.status(200).json({
      success: true,
      count: questions.length,
      questions,
    });
  } catch (error) {
    console.error("Get Questions Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch questions",
    });
  }
};

module.exports = {
  getQuestions,
};
