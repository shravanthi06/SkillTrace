
const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    skillName: {
      type: String,
      required: [true, "Skill name is required"],
      trim: true,
    },

    category: {
      type: String,
      enum: [
        "Programming",
        "Frontend Development",
        "Backend Development",
        "Database",
        "Data Structures",
        "Soft Skills",
        "Other",
      ],
      default: "Other",
    },

    proficiency: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
    },

    currentScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    targetScore: {
      type: Number,
      default: 80,
      min: 0,
      max: 100,
    },

    status: {
      type: String,
      enum: ["Not Started", "Learning", "Mastered"],
      default: "Not Started",
    },

    lastAssessedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate skills for the same user
skillSchema.index(
  { user: 1, skillName: 1 },
  { unique: true }
);

const Skill =
  mongoose.models.Skill ||
  mongoose.model("Skill", skillSchema);

module.exports = Skill;
