
const Progress = require("../models/Progress");

// Get all progress records
const getMyProgress = async (req, res) => {
  try {
    const progress = await Progress.find({
      user: req.user._id,
    })
      .populate("skill", "skillName category")
      .populate("assessment", "assessmentTitle difficulty score")
      .sort({ recordedAt: -1 });

    return res.status(200).json({
      success: true,
      count: progress.length,
      progress,
    });
  } catch (error) {
    console.error("Get Progress Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch progress",
    });
  }
};

// Get progress for one skill
const getSkillProgress = async (req, res) => {
  try {
    const progress = await Progress.find({
      user: req.user._id,
      skill: req.params.skillId,
    })
      .populate("skill", "skillName category")
      .sort({ recordedAt: 1 });

    return res.status(200).json({
      success: true,
      count: progress.length,
      progress,
    });
  } catch (error) {
    console.error("Get Skill Progress Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch skill progress",
    });
  }
};

// Get overall progress summary
const getProgressSummary = async (req, res) => {
  try {
    const progress = await Progress.find({
      user: req.user._id,
    });

    const totalAssessments = progress.length;

    const averageScore =
      totalAssessments === 0
        ? 0
        : Math.round(
            progress.reduce(
              (total, item) => total + item.currentScore,
              0
            ) / totalAssessments
          );

    const totalImprovement = progress.reduce(
      (total, item) => total + item.improvement,
      0
    );

    const improvedAssessments = progress.filter(
      (item) => item.improvement > 0
    ).length;

    return res.status(200).json({
      success: true,
      summary: {
        totalAssessments,
        averageScore,
        totalImprovement,
        improvedAssessments,
      },
    });
  } catch (error) {
    console.error("Progress Summary Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to generate progress summary",
    });
  }
};

module.exports = {
  getMyProgress,
  getSkillProgress,
  getProgressSummary,
};
