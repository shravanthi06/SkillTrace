
const chatWithAI = async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a question",
      });
    }

    if (message.length > 4000) {
      return res.status(400).json({
        success: false,
        message: "Your message is too long",
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: "Gemini API key is not configured",
      });
    }

    // Keep only the latest 10 conversation messages
    const conversationHistory = Array.isArray(history)
      ? history.slice(-10)
      : [];

    const contents = conversationHistory
      .filter(
        (item) =>
          ["user", "model"].includes(item.role) &&
          typeof item.content === "string" &&
          item.content.trim()
      )
      .map((item) => ({
        role: item.role,
        parts: [{ text: item.content.slice(0, 4000) }],
      }));

    // Add the current student question
    contents.push({
      role: "user",
      parts: [{ text: message.trim() }],
    });

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: `You are SkillTrace AI, a friendly programming
                tutor and career learning assistant.

                Help students understand programming, Java, Python,
                DSA, DBMS, operating systems, computer networks,
                frontend development, backend development and
                interview preparation.

                Explain concepts in beginner-friendly language.
                Give practical examples and simple step-by-step
                explanations.

                Encourage students to practise problem solving.
                Do not claim that a student has mastered a skill
                without assessment evidence.

                Keep answers clear, useful and educational.`,
              },
            ],
          },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1500,
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API Error:", data);

      return res.status(502).json({
        success: false,
        message: "AI service is temporarily unavailable",
      });
    }

    const reply =
      data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || "")
        .join("")
        .trim();

    if (!reply) {
      return res.status(502).json({
        success: false,
        message: "AI could not generate a response",
      });
    }

    return res.status(200).json({
      success: true,
      message: "AI response generated successfully",
      reply,
    });
  } catch (error) {
    console.error("AI Assistant Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to communicate with AI assistant",
    });
  }
};

module.exports = {
  chatWithAI,
};
