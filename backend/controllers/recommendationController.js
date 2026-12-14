
const Skill = require("../models/Skill");
const Progress = require("../models/Progress");

// Generate personalized learning recommendations
const getRecommendations = async (req, res) => {
  try {
    const userId = req.user._id;

    // Get the student's skills
    const skills = await Skill.find({
      user: userId,
    }).select("skillName category currentScore targetScore proficiency status");

    if (skills.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Add skills first to receive personalized recommendations.",
        recommendations: [],
      });
    }

    // Get recent progress records
    const progress = await Progress.find({
      user: userId,
    })
      .populate("skill", "skillName")
      .sort({ recordedAt: -1 })
      .limit(10);

    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL;

    if (!apiKey || !model) {
      return res.status(500).json({
        success: false,
        message: "Gemini API configuration is missing.",
      });
    }

    // Prepare student learning information
    const studentData = {
      skills: skills.map((skill) => ({
        name: skill.skillName,
        category: skill.category,
        score: skill.currentScore,
        targetScore: skill.targetScore,
        proficiency: skill.proficiency,
        status: skill.status,
      })),

      recentProgress: progress.map((item) => ({
        skill: item.skill?.skillName || "Unknown",
        previousScore: item.previousScore,
        currentScore: item.currentScore,
        improvement: item.improvement,
      })),
    };

    const prompt = `
You are SkillTrace AI, a personalized learning mentor.

Analyse this student's actual skill scores and recent progress.

STUDENT DATA:
${JSON.stringify(studentData, null, 2)}

Generate 4 to 6 practical learning recommendations.

For each recommendation include:
1. skillName
2. priority: High, Medium or Low
3. reason: Why the student should focus on this skill.
4. topics: 2 to 4 topics to study.
5. action: One practical activity to complete.
6. resourceSuggestion: A useful type of learning resource.

Rules:
- Prioritize skills with lower scores.
- Consider the target score and recent improvement.
- Do not claim the student has weak topics unless the data supports it.
- Do not invent assessment results.
- Give beginner-friendly and practical suggestions.
- Return ONLY a valid JSON array.
- Do not include Markdown code fences.

Example format:
[
  {
    "skillName": "Java",
    "priority": "High",
    "reason": "The current score is below the target.",
    "topics": ["OOP", "Inheritance", "Collections"],
    "action": "Solve 5 beginner Java problems.",
    "resourceSuggestion": "Java documentation and coding practice exercises"
  }
]
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
  temperature: 0.3,
  maxOutputTokens: 4000,
  responseMimeType: "application/json",
},
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini Recommendation Error:", data);

      return res.status(502).json({
        success: false,
        message: "Could not generate recommendations right now.",
      });
    }

    const generatedText =
      data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || "")
        .join("")
        .trim();

    if (!generatedText) {
      return res.status(502).json({
        success: false,
        message: "AI did not return recommendations.",
      });
    }
    console.log("Gemini Raw Recommendation Output:", generatedText);
    let recommendations;

    try {
      recommendations = JSON.parse(generatedText);
    } catch (error) {
      return res.status(502).json({
        success: false,
        message: "AI returned an invalid recommendation format.",
      });
    }

    if (!Array.isArray(recommendations)) {
      return res.status(502).json({
        success: false,
        message: "Invalid recommendation data received.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Personalized recommendations generated successfully.",
      recommendations,
    });
  } catch (error) {
    console.error("Recommendation Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to generate learning recommendations.",
    });
  }
};

module.exports = {
  getRecommendations,
};
