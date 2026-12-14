
const Skill = require("../models/Skill");
const Assessment = require("../models/Assessment");
const LearningPath = require("../models/LearningPath");
const Progress = require("../models/Progress");

// Get dashboard information
const getDashboard = async (req, res) => {
  try {
    const userId = req.user._id;

    // Fetch student information
    const [
      totalSkills,
      totalAssessments,
      completedAssessments,
      totalLearningPaths,
      masteredSkills,
      skills,
      assessments,
      progress,
    ] = await Promise.all([
      Skill.countDocuments({ user: userId }),

      Assessment.countDocuments({ user: userId }),

      Assessment.countDocuments({
        user: userId,
        status: "Completed",
      }),

      LearningPath.countDocuments({ user: userId }),

      Skill.countDocuments({
        user: userId,
        status: "Mastered",
      }),

      Skill.find({ user: userId }).sort({ createdAt: -1 }),

      Assessment.find({
        user: userId,
        status: "Completed",
      })
        .sort({ completedAt: -1 })
        .limit(5)
        .select("skillName assessmentTitle score completedAt difficulty"),

      Progress.find({ user: userId }),
    ]);

    // Calculate average assessment score
    const averageScore =
      completedAssessments === 0
        ? 0
        : Math.round(
            progress.length === 0
              ? 0
              : progress.reduce(
                  (total, item) => total + item.currentScore,
                  0
                ) / progress.length
          );

    // Find skills that need improvement
    const skillsToImprove = skills.filter(
      (skill) => skill.currentScore < 70
    );

    // Calculate overall skill score
    const overallSkillScore =
      totalSkills === 0
        ? 0
        : Math.round(
            skills.reduce(
              (total, skill) => total + skill.currentScore,
              0
            ) / totalSkills
          );

    return res.status(200).json({
      success: true,

      dashboard: {
        statistics: {
          totalSkills,
          totalAssessments,
          completedAssessments,
          totalLearningPaths,
          masteredSkills,
          averageScore,
          overallSkillScore,
        },

        skills,

        recentAssessments: assessments,

        skillsToImprove,
      },
    });
  } catch (error) {
    console.error("Dashboard Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to load dashboard",
    });
  }
};

module.exports = {
  getDashboard,
};
