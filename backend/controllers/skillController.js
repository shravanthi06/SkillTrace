
const Skill = require("../models/Skill");

// @desc Add a new skill
// @route POST /api/skills
const createSkill = async (req, res) => {
  try {
    const {
      skillName,
      category,
      proficiency,
      targetScore,
    } = req.body;

    if (!skillName || !skillName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Skill name is required",
      });
    }

    const existingSkill = await Skill.findOne({
      user: req.user._id,
      skillName: skillName.trim(),
    });

    if (existingSkill) {
      return res.status(409).json({
        success: false,
        message: "You have already added this skill",
      });
    }

    const skill = await Skill.create({
      user: req.user._id,
      skillName: skillName.trim(),
      category,
      proficiency,
      targetScore,
    });

    return res.status(201).json({
      success: true,
      message: "Skill added successfully",
      skill,
    });
  } catch (error) {
    console.error("Create Skill Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to add skill",
    });
  }
};

// @desc Get all skills of logged-in student
// @route GET /api/skills
const getMySkills = async (req, res) => {
  try {
    const skills = await Skill.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: skills.length,
      skills,
    });
  } catch (error) {
    console.error("Get Skills Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch skills",
    });
  }
};

// @desc Update a skill
// @route PUT /api/skills/:id
const updateSkill = async (req, res) => {
  try {
    const skill = await Skill.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Skill not found",
      });
    }

    const allowedFields = [
      "skillName",
      "category",
      "proficiency",
      "targetScore",
      "status",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        skill[field] =
          field === "skillName"
            ? String(req.body[field]).trim()
            : req.body[field];
      }
    });

    await skill.save();

    return res.status(200).json({
      success: true,
      message: "Skill updated successfully",
      skill,
    });
  } catch (error) {
    console.error("Update Skill Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update skill",
    });
  }
};

// @desc Delete a skill
// @route DELETE /api/skills/:id
const deleteSkill = async (req, res) => {
  try {
    const skill = await Skill.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Skill not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Skill deleted successfully",
    });
  } catch (error) {
    console.error("Delete Skill Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete skill",
    });
  }
};

module.exports = {
  createSkill,
  getMySkills,
  updateSkill,
  deleteSkill,
};
