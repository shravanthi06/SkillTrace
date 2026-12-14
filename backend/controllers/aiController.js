
const chatWithAI = async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "Gemini API key is missing in backend .env.",
      });
    }

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a question.",
      });
    }

    if (message.length > 4000) {
      return res.status(400).json({
        success: false,
        message: "Your question is too long.",
      });
    }

    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const safeHistory = Array.isArray(history)
      ? history
          .filter(
            (item) =>
              ["user", "assistant"].includes(item.sender) &&
              typeof item.text === "string"
          )
          .slice(-10)
          .map((item) => ({
            role: item.sender === "assistant" ? "model" : "user",
            parts: [{ text: item.text.slice(0, 4000) }],
          }))
      : [];

    const contents = [
      ...safeHistory,
      {
        role: "user",
        parts: [{ text: message.trim() }],
      },
    ];

    let response;

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents,
          config: {
            systemInstruction,
            temperature: 0.7,
            maxOutputTokens: 1800,
          },
        });

        break;
      } catch (error) {
        console.error(`Gemini attempt ${attempt}:`, error);

        const status = error.status || error.code;

        const temporaryError =
          status === 503 ||
          status === 429 ||
          status === 500 ||
          status === 504;

        if (!temporaryError || attempt === 3) {
          throw error;
        }

        await new Promise((resolve) =>
          setTimeout(resolve, attempt * 2000)
        );
      }
    }

    const answer = response?.text;

    if (!answer) {
      throw new Error("Gemini returned an empty response.");
    }

    return res.status(200).json({
      success: true,
      answer,
      resources: getResources(message),
    });
  } catch (error) {
    console.error("SkillTrace AI Error:", error);

    return res.status(500).json({
      success: false,
      message: "AI service is temporarily unavailable. Please try again.",
    });
  }
};

module.exports = { chatWithAI };
