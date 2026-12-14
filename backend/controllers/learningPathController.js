
const LearningPath = require("../models/LearningPath");
const Skill = require("../models/Skill");

// Create a learning path
const createLearningPath = async (req, res) => {
  try {
    const {
      skillId,
      title,
      description,
      difficulty,
      resources,
      steps,
    } = req.body;

    if (!skillId || !title) {
      return res.status(400).json({
        success: false,
        message: "Skill and learning path title are required",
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

    const learningPath = await LearningPath.create({
      user: req.user._id,
      skill: skill._id,
      title,
      description,
      difficulty,
      resources,
      steps,
    });

    return res.status(201).json({
      success: true,
      message: "Learning path created successfully",
      learningPath,
    });
  } catch (error) {
    console.error("Create Learning Path Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create learning path",
    });
  }
};

// Get all learning paths
const getMyLearningPaths = async (req, res) => {
  try {
    const learningPaths = await LearningPath.find({
      user: req.user._id,
    })
      .populate("skill", "skillName category currentScore")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: learningPaths.length,
      learningPaths,
    });
  } catch (error) {
    console.error("Get Learning Paths Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch learning paths",
    });
  }
};

// Get one learning path
const getLearningPathById = async (req, res) => {
  try {
    const learningPath = await LearningPath.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate("skill", "skillName category currentScore");

    if (!learningPath) {
      return res.status(404).json({
        success: false,
        message: "Learning path not found",
      });
    }

    return res.status(200).json({
      success: true,
      learningPath,
    });
  } catch (error) {
    console.error("Get Learning Path Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch learning path",
    });
  }
};

// Update learning path steps and progress
const updateLearningPath = async (req, res) => {
  try {
    const learningPath = await LearningPath.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!learningPath) {
      return res.status(404).json({
        success: false,
        message: "Learning path not found",
      });
    }

    if (req.body.steps !== undefined) {
      if (!Array.isArray(req.body.steps)) {
        return res.status(400).json({
          success: false,
          message: "Steps must be an array",
        });
      }

      learningPath.steps = req.body.steps;
    }

    if (req.body.title !== undefined) {
      learningPath.title = req.body.title;
    }

    if (req.body.description !== undefined) {
      learningPath.description = req.body.description;
    }

    const totalSteps = learningPath.steps.length;

    const completedSteps = learningPath.steps.filter(
      (step) => step.completed
    ).length;

    learningPath.progressPercentage =
      totalSteps === 0
        ? 0
        : Math.round((completedSteps / totalSteps) * 100);

    learningPath.status =
      totalSteps > 0 && completedSteps === totalSteps
        ? "Completed"
        : completedSteps > 0
          ? "In Progress"
          : "Not Started";

    await learningPath.save();

    return res.status(200).json({
      success: true,
      message: "Learning path updated successfully",
      learningPath,
    });
  } catch (error) {
    console.error("Update Learning Path Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update learning path",
    });
  }
};

// Delete a learning path
const deleteLearningPath = async (req, res) => {
  try {
    const learningPath = await LearningPath.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!learningPath) {
      return res.status(404).json({
        success: false,
        message: "Learning path not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Learning path deleted successfully",
    });
  } catch (error) {
    console.error("Delete Learning Path Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete learning path",
    });
  }
};

module.exports = {
  createLearningPath,
  getMyLearningPaths,
  getLearningPathById,
  updateLearningPath,
  deleteLearningPath,
};
