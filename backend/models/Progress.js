
const mongoose = require("mongoose");

const progressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Skill",
      required: true,
    },

    assessment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assessment",
      default: null,
    },

    previousScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    currentScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    improvement: {
      type: Number,
      default: 0,
    },

    recordedAt: {
      type: Date,
      default: Date.now,
    },

    remarks: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Progress =
  mongoose.models.Progress ||
  mongoose.model("Progress", progressSchema);

module.exports = Progress;
