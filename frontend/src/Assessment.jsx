
import { useState } from "react";
import {
  Brain,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  RotateCcw,
  Trophy,
  Target,
  Sparkles,
} from "lucide-react";
import "./Assessment.css";

// Get a unique ID for the currently logged-in user.
function getCurrentUserId() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    let userId =
      user?._id ||
      user?.id ||
      user?.userId ||
      user?.email;

    // Fallback: read the ID from the JWT payload if needed.
    if (!userId) {
      const token = localStorage.getItem("token");

      if (token) {
        const payloadPart = token.split(".")[1];

        if (payloadPart) {
          const base64 = payloadPart
            .replace(/-/g, "+")
            .replace(/_/g, "/");

          const payload = JSON.parse(atob(base64));

          userId =
            payload.id ||
            payload._id ||
            payload.userId ||
            payload.email;
        }
      }
    }

    return userId ? String(userId) : null;
  } catch (error) {
    console.error("Unable to identify logged-in user:", error);
    return null;
  }
}

function getResultsStorageKey() {
  const userId = getCurrentUserId();

  return userId ? `skillTraceResults_${userId}` : null;
}

const skillOptions = [
  {
    name: "Java",
    description: "Test your Java programming fundamentals",
    icon: "☕",
    color: "blue",
  },
  {
    name: "Python",
    description: "Evaluate your Python programming knowledge",
    icon: "🐍",
    color: "light",
  },
  {
    name: "DSA",
    description: "Check your data structures and algorithms",
    icon: "🧠",
    color: "navy",
  },
  {
    name: "React",
    description: "Test your React development knowledge",
    icon: "⚛️",
    color: "blue",
  },
];

const questions = {
  Java: [
    {
      question: "Which keyword is used to create a class in Java?",
      options: ["function", "class", "define", "struct"],
      answer: "class",
      explanation: "The class keyword is used to declare a class in Java.",
    },
    {
      question: "Which method is the entry point of a Java application?",
      options: ["start()", "run()", "main()", "execute()"],
      answer: "main()",
      explanation:
        "The main method is the starting point of a standard Java application.",
    },
    {
      question: "Which of the following is not a primitive data type in Java?",
      options: ["int", "boolean", "String", "char"],
      answer: "String",
      explanation:
        "String is a class in Java, not a primitive data type.",
    },
  ],

  Python: [
    {
      question: "Which symbol is used for comments in Python?",
      options: ["//", "#", "/*", "--"],
      answer: "#",
      explanation: "Python uses the # symbol for single-line comments.",
    },
    {
      question: "Which data type stores key-value pairs?",
      options: ["List", "Tuple", "Dictionary", "Set"],
      answer: "Dictionary",
      explanation: "A dictionary stores data as key-value pairs.",
    },
    {
      question: "What is the output of print(2 ** 3)?",
      options: ["6", "8", "9", "5"],
      answer: "8",
      explanation:
        "The ** operator performs exponentiation. 2 raised to 3 is 8.",
    },
  ],

  DSA: [
    {
      question: "Which data structure follows LIFO?",
      options: ["Queue", "Stack", "Array", "Linked List"],
      answer: "Stack",
      explanation: "Stack follows Last In, First Out (LIFO).",
    },
    {
      question: "What is the time complexity of binary search?",
      options: ["O(n)", "O(n²)", "O(log n)", "O(1)"],
      answer: "O(log n)",
      explanation:
        "Binary search repeatedly divides the search space into half.",
    },
    {
      question: "Which data structure follows FIFO?",
      options: ["Stack", "Tree", "Queue", "Graph"],
      answer: "Queue",
      explanation: "Queue follows First In, First Out (FIFO).",
    },
  ],

  React: [
    {
      question: "What is React primarily used for?",
      options: [
        "Database management",
        "Building user interfaces",
        "Operating systems",
        "Server configuration",
      ],
      answer: "Building user interfaces",
      explanation:
        "React is a JavaScript library used to build user interfaces.",
    },
    {
      question: "Which hook is used to manage state in a functional component?",
      options: ["useEffect", "useState", "useRef", "useContext"],
      answer: "useState",
      explanation:
        "The useState hook allows functional components to manage state.",
    },
    {
      question: "What is JSX?",
      options: [
        "A database",
        "A CSS framework",
        "A JavaScript syntax extension",
        "A programming language",
      ],
      answer: "A JavaScript syntax extension",
      explanation:
        "JSX allows developers to write HTML-like syntax inside JavaScript.",
    },
  ],
};

function Assessment() {
  const [selectedSkill, setSelectedSkill] = useState("");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResult, setShowResult] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const activeQuestions = selectedSkill
    ? questions[selectedSkill]
    : [];

  const question = activeQuestions[currentQuestion];

  const score = activeQuestions.reduce((total, item, index) => {
    return total + (selectedAnswers[index] === item.answer ? 1 : 0);
  }, 0);

  const percentage = activeQuestions.length
    ? Math.round((score / activeQuestions.length) * 100)
    : 0;

  const handleSkillSelection = (skill) => {
    setSelectedSkill(skill);
    setCurrentQuestion(0);
    setSelectedAnswers({});
    setShowResult(false);
    setShowExplanation(false);
  };

  const handleAnswerSelection = (answer) => {
    if (showExplanation) return;

    setSelectedAnswers((previous) => ({
      ...previous,
      [currentQuestion]: answer,
    }));
  };

  const handleNext = () => {
    if (selectedAnswers[currentQuestion] === undefined) return;

    if (currentQuestion < activeQuestions.length - 1) {
      setCurrentQuestion((previous) => previous + 1);
      setShowExplanation(false);
    } else {
      finishAssessment();
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((previous) => previous - 1);
      setShowExplanation(false);
    }
  };

  const finishAssessment = () => {
    const finalScore = activeQuestions.reduce(
      (total, item, index) =>
        total + (selectedAnswers[index] === item.answer ? 1 : 0),
      0
    );

    const finalPercentage = Math.round(
      (finalScore / activeQuestions.length) * 100
    );

    let level = "Beginner";

    if (finalPercentage >= 80) {
      level = "Advanced";
    } else if (finalPercentage >= 50) {
      level = "Intermediate";
    }

    const result = {
      id: Date.now(),
      skill: selectedSkill,
      level,
      score: finalScore,
      total: activeQuestions.length,
      percentage: finalPercentage,
      date: new Date().toISOString(),
    };

    try {
      const storageKey = getResultsStorageKey();

      if (!storageKey) {
        alert("Please log in again to save your assessment.");
        return;
      }

      const existingResults = JSON.parse(
        localStorage.getItem(storageKey) || "[]"
      );

      const safeResults = Array.isArray(existingResults)
        ? existingResults
        : [];

      const updatedResults = [...safeResults, result];

      localStorage.setItem(
        storageKey,
        JSON.stringify(updatedResults)
      );

      window.dispatchEvent(
        new Event("skillTraceResultsUpdated")
      );
    } catch (error) {
      console.error("Unable to save assessment result:", error);
      alert("Unable to save your assessment. Please try again.");
      return;
    }

    setShowResult(true);
  };

  const restartAssessment = () => {
    setSelectedSkill("");
    setCurrentQuestion(0);
    setSelectedAnswers({});
    setShowResult(false);
    setShowExplanation(false);
  };

  const getResultMessage = () => {
    if (percentage >= 80) {
      return "Excellent work! You have a strong understanding of this skill.";
    }

    if (percentage >= 50) {
      return "Good effort! Keep practising to strengthen your knowledge.";
    }

    return "You are at the beginning of your learning journey. Keep going!";
  };

  if (!selectedSkill) {
    return (
      <div className="assessment-page">
        <div className="assessment-heading">
          <div>
            <span className="assessment-eyebrow">
              <Sparkles size={15} />
              SKILLTRACE ASSESSMENT
            </span>

            <h1>Discover Your Skill Level</h1>

            <p>
              Choose a skill and take a short assessment to
              understand your current knowledge.
            </p>
          </div>

          <div className="assessment-heading-icon">
            <Brain size={34} />
          </div>
        </div>

        <div className="assessment-info-card">
          <div className="assessment-info-icon">
            <Target size={23} />
          </div>

          <div>
            <h3>How does it work?</h3>
            <p>
              Answer a few questions, receive your score and
              discover areas where you can improve.
            </p>
          </div>
        </div>

        <h2 className="assessment-section-title">
          Select Your Skill
        </h2>

        <div className="assessment-skill-grid">
          {skillOptions.map((skill) => (
            <button
              className="assessment-skill-card"
              key={skill.name}
              onClick={() => handleSkillSelection(skill.name)}
            >
              <div
                className={`assessment-skill-icon ${skill.color}`}
              >
                {skill.icon}
              </div>

              <div className="assessment-skill-content">
                <h3>{skill.name}</h3>
                <p>{skill.description}</p>
                <span>
                  3 Questions <ChevronRight size={15} />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (showResult) {
    return (
      <div className="assessment-page">
        <div className="assessment-result-card">
          <div className="result-trophy">
            <Trophy size={42} />
          </div>

          <span className="assessment-eyebrow">
            ASSESSMENT COMPLETED
          </span>

          <h1>Well Done!</h1>

          <p className="result-description">
            You have completed your {selectedSkill} assessment.
          </p>

          <div className="result-score-circle">
            <div>
              <strong>{percentage}%</strong>
              <span>Your Score</span>
            </div>
          </div>

          <div className="result-details-grid">
            <div className="result-detail">
              <span>Correct Answers</span>
              <strong>
                {score}/{activeQuestions.length}
              </strong>
            </div>

            <div className="result-detail">
              <span>Skill Level</span>
              <strong>
                {percentage >= 80
                  ? "Advanced"
                  : percentage >= 50
                  ? "Intermediate"
                  : "Beginner"}
              </strong>
            </div>
          </div>

          <div className="result-message">
            <CheckCircle2 size={20} />
            <p>{getResultMessage()}</p>
          </div>

          <button
            className="assessment-primary-button"
            onClick={restartAssessment}
          >
            <RotateCcw size={17} />
            Take Another Assessment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="assessment-page">
      <div className="assessment-heading">
        <div>
          <span className="assessment-eyebrow">
            <Brain size={15} />
            SKILL ASSESSMENT
          </span>

          <h1>{selectedSkill} Assessment</h1>

          <p>
            Answer each question carefully and test your
            understanding.
          </p>
        </div>

        <button
          className="assessment-back-button"
          onClick={restartAssessment}
        >
          <ChevronLeft size={17} />
          Change Skill
        </button>
      </div>

      <div className="assessment-question-card">
        <div className="assessment-progress-header">
          <span>
            Question {currentQuestion + 1} of{" "}
            {activeQuestions.length}
          </span>

          <span>
            {Math.round(
              ((currentQuestion + 1) / activeQuestions.length) * 100
            )}
            % Completed
          </span>
        </div>

        <div className="assessment-progress-track">
          <div
            className="assessment-progress-fill"
            style={{
              width: `${
                ((currentQuestion + 1) / activeQuestions.length) *
                100
              }%`,
            }}
          />
        </div>

        <div className="question-number">
          QUESTION {String(currentQuestion + 1).padStart(2, "0")}
        </div>

        <h2 className="assessment-question">
          {question.question}
        </h2>

        <div className="assessment-options">
          {question.options.map((option, index) => {
            const isSelected =
              selectedAnswers[currentQuestion] === option;

            const isCorrect = option === question.answer;

            let optionClass = "";

            if (showExplanation && isCorrect) {
              optionClass = "correct";
            } else if (
              showExplanation &&
              isSelected &&
              !isCorrect
            ) {
              optionClass = "incorrect";
            } else if (isSelected) {
              optionClass = "selected";
            }

            return (
              <button
                key={option}
                className={`assessment-option ${optionClass}`}
                onClick={() => handleAnswerSelection(option)}
              >
                <span className="option-letter">
                  {String.fromCharCode(65 + index)}
                </span>

                <span className="option-text">{option}</span>

                {showExplanation && isCorrect && (
                  <CheckCircle2 size={19} />
                )}
              </button>
            );
          })}
        </div>

        {showExplanation && (
          <div className="assessment-explanation">
            <CheckCircle2 size={19} />
            <p>{question.explanation}</p>
          </div>
        )}

        <div className="assessment-question-footer">
          <button
            className="assessment-secondary-button"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
          >
            <ChevronLeft size={17} />
            Previous
          </button>

          {!showExplanation ? (
            <button
              className="assessment-primary-button"
              onClick={() => setShowExplanation(true)}
              disabled={
                selectedAnswers[currentQuestion] === undefined
              }
            >
              Check Answer
              <ChevronRight size={17} />
            </button>
          ) : (
            <button
              className="assessment-primary-button"
              onClick={handleNext}
            >
              {currentQuestion === activeQuestions.length - 1
                ? "Finish Assessment"
                : "Next Question"}
              <ChevronRight size={17} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Assessment;
