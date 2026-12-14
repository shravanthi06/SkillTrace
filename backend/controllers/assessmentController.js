
const mongoose = require("mongoose");

const Assessment = require("../models/Assessment");
const Skill = require("../models/Skill");
const Question = require("../models/Question");
const Progress = require("../models/Progress");

// Start assessment
const startAssessment = async (req, res) => {
  try {
    const {
      skillId,
      difficulty = "Beginner",
      totalQuestions = 10,
    } = req.body;

    if (!mongoose.isValidObjectId(skillId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid skill ID",
      });
    }

    if (!["Beginner", "Intermediate", "Advanced"].includes(difficulty)) {
      return res.status(400).json({
        success: false,
        message: "Invalid difficulty",
      });
    }

    if (
      !Number.isInteger(totalQuestions) ||
      totalQuestions < 1 ||
      totalQuestions > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "Question count must be between 1 and 50",
      });
    }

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

    // Select exact questions from question bank
    const selectedQuestions = await Question.aggregate([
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
          size: totalQuestions,
        },
      },
      {
        $project: {
          _id: 1,
        },
      },
    ]);

    if (selectedQuestions.length !== totalQuestions) {
      return res.status(400).json({
        success: false,
        message: "Not enough questions available",
      });
    }

    const assessment = await Assessment.create({
      user: req.user._id,
      skill: skill._id,
      skillName: skill.skillName,
      assessmentTitle: `${skill.skillName} Assessment`,
      difficulty,
      totalQuestions,
      questionIds: selectedQuestions.map((q) => q._id),
      status: "In Progress",
    });

    return res.status(201).json({
      success: true,
      message: "Assessment started successfully",
      assessment,
    });
  } catch (error) {
    console.error("Start Assessment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to start assessment",
    });
  }
};

// Get all assessments
const getMyAssessments = async (req, res) => {
  try {
    const assessments = await Assessment.find({
      user: req.user._id,
    })
      .populate("skill", "skillName category")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: assessments.length,
      assessments,
    });
  } catch (error) {
    console.error("Get Assessments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch assessments",
    });
  }
};

// Get one assessment
const getAssessmentById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assessment ID",
      });
    }

    const assessment = await Assessment.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate("skill", "skillName category");

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "Assessment not found",
      });
    }

    return res.status(200).json({
      success: true,
      assessment,
    });
  } catch (error) {
    console.error("Get Assessment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch assessment",
    });
  }
};

// Submit assessment
const submitAssessment = async (req, res) => {
  try {
    const { answers, timeTaken = 0 } = req.body;
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assessment ID",
      });
    }

    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please submit your answers",
      });
    }

    if (!Number.isInteger(timeTaken) || timeTaken < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid time taken",
      });
    }

    const assessment = await Assessment.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "Assessment not found",
      });
    }

    if (assessment.status === "Completed") {
      return res.status(400).json({
        success: false,
        message: "Assessment already submitted",
      });
    }

    if (answers.length !== assessment.totalQuestions) {
      return res.status(400).json({
        success: false,
        message: "Please answer all questions",
      });
    }

    const submittedIds = answers.map((a) => String(a.questionId));
    const savedIds = (assessment.questionIds || []).map((id) =>
      id.toString()
    );

    if (
      submittedIds.some((id) => !mongoose.isValidObjectId(id)) ||
      new Set(submittedIds).size !== submittedIds.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or duplicate question IDs",
      });
    }

    if (
      savedIds.length !== assessment.totalQuestions ||
      submittedIds.some((id) => !savedIds.includes(id)) ||
      savedIds.some((id) => !submittedIds.includes(id))
    ) {
      return res.status(400).json({
        success: false,
        message: "Submitted questions do not match this assessment",
      });
    }

    // Fetch exact saved questions
    const questions = await Question.find({
      _id: { $in: assessment.questionIds },
      isActive: true,
    }).select("+correctAnswer");

    if (questions.length !== assessment.totalQuestions) {
      return res.status(400).json({
        success: false,
        message: "Assessment questions could not be found",
      });
    }

    const questionMap = new Map(
      questions.map((q) => [q._id.toString(), q])
    );

    let correctAnswers = 0;

    const evaluatedAnswers = answers.map((answer) => {
      const question = questionMap.get(String(answer.questionId));

      if (!question) {
        throw new Error("Invalid question");
      }

      const selectedAnswer = String(
        answer.selectedAnswer || ""
      ).trim();

      if (!question.options.includes(selectedAnswer)) {
        throw new Error("Invalid answer option");
      }

      const isCorrect = selectedAnswer === question.correctAnswer;

      if (isCorrect) correctAnswers++;

      return {
        questionId: question._id,
        selectedAnswer,
        isCorrect,
      };
    });

    const score = Math.round(
      (correctAnswers / assessment.totalQuestions) * 100
    );

    const skill = await Skill.findOne({
      _id: assessment.skill,
      user: req.user._id,
    });

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Associated skill not found",
      });
    }

    const previousScore = skill.currentScore || 0;

    assessment.answers = evaluatedAnswers;
    assessment.correctAnswers = correctAnswers;
    assessment.score = score;
    assessment.timeTaken = timeTaken;
    assessment.status = "Completed";
    assessment.completedAt = new Date();

    await assessment.save();

    skill.currentScore = score;
    skill.lastAssessedAt = new Date();

    if (score >= 80) {
      skill.proficiency = "Advanced";
      skill.status = "Mastered";
    } else if (score >= 50) {
      skill.proficiency = "Intermediate";
      skill.status = "Learning";
    } else {
      skill.proficiency = "Beginner";
      skill.status = "Learning";
    }

    await skill.save();

    const progress = await Progress.create({
      user: req.user._id,
      skill: skill._id,
      assessment: assessment._id,
      previousScore,
      currentScore: score,
      improvement: score - previousScore,
      remarks: `Completed ${assessment.assessmentTitle}`,
    });

    return res.status(200).json({
      success: true,
      message: "Assessment submitted successfully",
      result: {
        assessmentId: assessment._id,
        skillName: assessment.skillName,
        totalQuestions: assessment.totalQuestions,
        correctAnswers,
        score,
        timeTaken,
        proficiency: skill.proficiency,
        status: skill.status,
      },
      progress,
    });
  } catch (error) {
    console.error("Submit Assessment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit assessment",
    });
  }
};

module.exports = {
  startAssessment,
  getMyAssessments,
  getAssessmentById,
  submitAssessment,
};
