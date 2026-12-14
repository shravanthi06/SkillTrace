
import { useEffect, useState } from "react";
import {
  Bot,
  Send,
  Sparkles,
  UserRound,
  BookOpen,
  Code,
  Target,
  Lightbulb,
  RotateCcw,
  ExternalLink,
} from "lucide-react";
import "./AIAssistant.css";

const suggestions = [
  { icon: <Code size={17} />, text: "How do I start learning Java?" },
  { icon: <Target size={17} />, text: "How can I improve my problem-solving skills?" },
  { icon: <BookOpen size={17} />, text: "Create a beginner-friendly DSA study plan." },
  { icon: <Lightbulb size={17} />, text: "Explain React props and state with examples." },
  { icon: <Sparkles size={17} />, text: "How do I use SkillTrace assessments?" },
];

const initialMessage = {
  id: 1,
  sender: "assistant",
  text: "Hello! I'm your SkillTrace AI Learning Assistant. Ask me programming questions, request a study plan, find free learning resources, or ask how to use SkillTrace. I'll guide you step by step!",
  resources: [],
};

export default function AIAssistant() {
  const token = localStorage.getItem("token");
  const storageKey = `skilltrace_ai_chat_${token || "guest"}`;

  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [initialMessage];
    } catch {
      return [initialMessage];
    }
  });

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(messages));
  }, [messages, storageKey]);

  const sendMessage = async (messageText = input) => {
    const trimmedMessage = messageText.trim();

    if (!trimmedMessage || isTyping) return;

    const authToken = localStorage.getItem("token");

    if (!authToken) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          sender: "assistant",
          text: "Please log in again to use SkillTrace AI.",
          resources: [],
        },
      ]);
      return;
    }

    const userMessage = {
      id: Date.now(),
      sender: "user",
      text: trimmedMessage,
      resources: [],
    };

    const previousHistory = messages
      .filter((item) => item.id !== 1)
      .slice(-10)
      .map((item) => ({
        sender: item.sender,
        text: item.text,
      }));

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await fetch("http://localhost:5000/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          message: trimmedMessage,
          history: previousHistory,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to get an AI response.");
      }

      const aiAnswer =
        data.reply ||
        data.answer ||
        data.message ||
        "AI did not return an answer. Please try again.";

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "assistant",
          text: aiAnswer,
          resources: Array.isArray(data.resources) ? data.resources : [],
        },
      ]);
    } catch (error) {
      console.error("SkillTrace AI Error:", error);

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "assistant",
          text: error.message || "Unable to connect to SkillTrace AI. Please try again.",
          resources: [],
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const resetChat = () => {
    setMessages([initialMessage]);
    setInput("");
    setIsTyping(false);
    localStorage.removeItem(storageKey);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage();
  };

  return (
    <div className="ai-assistant-page">
      <div className="ai-assistant-heading">
        <div>
          <span className="ai-assistant-eyebrow">
            <Sparkles size={15} /> YOUR LEARNING COMPANION
          </span>
          <h1>AI Learning Assistant</h1>
          <p>
            Ask technical questions, get study guidance, and discover useful
            learning resources.
          </p>
        </div>

        <button className="ai-reset-button" onClick={resetChat}>
          <RotateCcw size={15} />
          New Chat
        </button>
      </div>

      <div className="ai-assistant-layout">
        <section className="ai-chat-panel">
          <div className="ai-chat-header">
            <div className="ai-chat-avatar">
              <Bot size={22} />
              <span />
            </div>

            <div className="ai-chat-header-info">
              <h2>SkillTrace Assistant</h2>
              <p>AI learning support</p>
            </div>

            <span className="ai-chat-status">Online</span>
          </div>

          <div className="ai-chat-messages">
            {messages.map((message) => (
              <div
                className={`ai-message-row ${message.sender}`}
                key={message.id}
              >
                <div className="ai-message-avatar">
                  {message.sender === "assistant" ? (
                    <Bot size={17} />
                  ) : (
                    <UserRound size={17} />
                  )}
                </div>

                <div className="ai-message-content">
                  <span className="ai-message-sender">
                    {message.sender === "assistant" ? "SkillTrace AI" : "You"}
                  </span>

                  <div className="ai-message-bubble">
                    {(message.text || "").split("\n").map((line, index) => (
                      <p key={`${message.id}-${index}`}>
                        {line || "\u00A0"}
                      </p>
                    ))}
                  </div>

                  {message.resources?.length > 0 && (
                    <div className="ai-resource-list">
                      <h4>
                        <BookOpen size={16} />
                        Recommended Learning Resources
                      </h4>

                      {message.resources.map((resource, index) => (
                        <a
                          key={resource.url || index}
                          className="ai-resource-card"
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <div>
                            <strong>{resource.title}</strong>
                            <span>{resource.description}</span>
                            <small>{resource.type}</small>
                          </div>
                          <ExternalLink size={16} />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="ai-message-row assistant">
                <div className="ai-message-avatar">
                  <Bot size={17} />
                </div>
                <div className="ai-message-content">
                  <span className="ai-message-sender">SkillTrace AI</span>
                  <div className="ai-typing">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="ai-chat-suggestions">
            <span>Try asking</span>
            <div>
              {suggestions.slice(0, 3).map((suggestion) => (
                <button
                  key={suggestion.text}
                  onClick={() => sendMessage(suggestion.text)}
                  disabled={isTyping}
                >
                  {suggestion.icon}
                  {suggestion.text}
                </button>
              ))}
            </div>
          </div>

          <form className="ai-chat-input-area" onSubmit={handleSubmit}>
            <input
              id="ai-chat-input"
              name="message"
              type="text"
              placeholder="Ask about programming, learning or SkillTrace..."
              value={input}
              onChange={(event) => setInput(event.target.value)}
              disabled={isTyping}
            />

            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          </form>

          <p className="ai-chat-disclaimer">
            AI-generated learning guidance. Always verify important technical
            information and practise what you learn.
          </p>
        </section>

        <aside className="ai-assistant-sidebar">
          <div className="ai-help-card">
            <div className="ai-help-icon">
              <Sparkles size={21} />
            </div>
            <h2>How can I help?</h2>
            <p>
              Learn programming, understand concepts, prepare for interviews,
              and discover free study materials.
            </p>
          </div>

          <div className="ai-suggestion-card">
            <h3>Suggested Questions</h3>

            {suggestions.map((suggestion) => (
              <button
                key={suggestion.text}
                onClick={() => sendMessage(suggestion.text)}
                disabled={isTyping}
              >
                <span>{suggestion.icon}</span>
                <p>{suggestion.text}</p>
              </button>
            ))}
          </div>

          <div className="ai-tip-card">
            <Lightbulb size={19} />
            <div>
              <h3>Learning Tip</h3>
              <p>
                Learn one concept, practise it with code, and revise it before
                moving to the next topic.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
