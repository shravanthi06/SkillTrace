
import { useEffect, useState } from "react";
import {
  Sparkles,
  Clock,
  BookOpen,
  CheckCircle2,
  ArrowLeft,
  X,
  Code,
  Database,
  Globe,
  Award,
} from "lucide-react";
import "./LearningPaths.css";

const learningPaths = [
  {
    id: "java",
    title: "Java Programming",
    description:
      "Build a strong foundation in Java programming, from basic syntax to object-oriented programming.",
    level: "Beginner",
    category: "Programming",
    duration: "6 Weeks",
    icon: "java",
    topics: [
      "Introduction to Java and Setup",
      "Variables and Data Types",
      "Operators and Conditional Statements",
      "Loops and Pattern Programming",
      "Methods and Arrays",
      "Strings and String Manipulation",
      "Object-Oriented Programming",
      "Classes and Objects",
      "Inheritance and Polymorphism",
      "Abstraction and Encapsulation",
      "Exception Handling",
      "Collections Framework Basics",
    ],
  },
  {
    id: "dsa",
    title: "Data Structures & Algorithms",
    description:
      "Develop problem-solving skills and understand essential data structures and algorithms.",
    level: "Beginner",
    category: "Problem Solving",
    duration: "8 Weeks",
    icon: "dsa",
    topics: [
      "Introduction to DSA",
      "Time and Space Complexity",
      "Arrays",
      "Strings",
      "Searching Algorithms",
      "Sorting Algorithms",
      "Recursion",
      "Linked Lists",
      "Stacks",
      "Queues",
      "Hashing",
      "Trees and Binary Trees",
      "Binary Search Trees",
      "Graphs Basics",
      "Greedy Algorithms",
      "Dynamic Programming Basics",
    ],
  },
  {
    id: "fullstack",
    title: "Full Stack Web Development",
    description:
      "Learn frontend and backend development and build complete web applications.",
    level: "Beginner",
    category: "Web Development",
    duration: "10 Weeks",
    icon: "web",
    topics: [
      "How the Web Works",
      "HTML Fundamentals",
      "HTML Forms and Semantic Elements",
      "CSS Fundamentals",
      "Flexbox and CSS Grid",
      "Responsive Web Design",
      "JavaScript Fundamentals",
      "DOM Manipulation",
      "JavaScript ES6+",
      "React Fundamentals",
      "Components, Props and State",
      "React Hooks and Routing",
      "Node.js Fundamentals",
      "Express.js and REST APIs",
      "MongoDB Fundamentals",
      "MERN Stack Integration",
      "Authentication and Authorization",
      "Deployment and GitHub",
    ],
  },
];

function getCurrentUserId() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const userId =
      user?._id || user?.id || user?.userId || user?.email;

    if (userId) return String(userId);

    // Fallback: get the account ID from the JWT payload.
    const token = localStorage.getItem("token");
    if (token) {
      const payload = JSON.parse(
        atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
      );

      const tokenUserId =
        payload?.id || payload?._id || payload?.userId ||
        payload?.sub || payload?.email;

      if (tokenUserId) return String(tokenUserId);
    }
  } catch (error) {
    console.error("Unable to identify logged-in user:", error);
  }

  return null;
}

function getProgressStorageKey() {
  const userId = getCurrentUserId();
  return userId
    ? `skillTraceLearningProgress_${encodeURIComponent(userId)}`
    : null;
}

function getSavedProgress() {
  try {
    const key = getProgressStorageKey();
    if (!key) return {};

    const saved = JSON.parse(localStorage.getItem(key) || "{}");

    return saved && typeof saved === "object" && !Array.isArray(saved)
      ? saved
      : {};
  } catch {
    return {};
  }
}

function getPathIcon(icon) {
  if (icon === "java") return <Code size={25} />;
  if (icon === "dsa") return <Database size={25} />;
  return <Globe size={25} />;
}

function LearningPaths() {
  const [progress, setProgress] = useState(getSavedProgress);
  const [selectedPath, setSelectedPath] = useState(null);

  useEffect(() => {
    const key = getProgressStorageKey();

    // Do not save shared data if the account ID is unavailable.
    if (!key) return;

    localStorage.setItem(key, JSON.stringify(progress));
  }, [progress]);

  const getCompletedTopics = (pathId) => {
    const topics = progress[pathId];
    return Array.isArray(topics) ? topics : [];
  };

  const getPercentage = (path) => {
    const completed = getCompletedTopics(path.id).length;
    return Math.round((completed / path.topics.length) * 100);
  };

  const toggleTopic = (pathId, topicIndex) => {
    setProgress((previous) => {
      const currentTopics = Array.isArray(previous[pathId])
        ? previous[pathId]
        : [];

      const updatedTopics = currentTopics.includes(topicIndex)
        ? currentTopics.filter((index) => index !== topicIndex)
        : [...currentTopics, topicIndex];

      return {
        ...previous,
        [pathId]: updatedTopics,
      };
    });
  };

  const completedPaths = learningPaths.filter(
    (path) => getPercentage(path) === 100
  ).length;

  const totalCompletedTopics = learningPaths.reduce(
    (total, path) => total + getCompletedTopics(path.id).length,
    0
  );

  return (
    <div className="learning-page">
      <section className="learning-welcome">
        <div className="learning-welcome-text">
          <span className="learning-eyebrow">
            <Sparkles size={15} />
            PERSONALIZED LEARNING
          </span>

          <h1>Learning Paths</h1>

          <p>
            Follow structured learning paths, complete topics step by step and
            build your technical skills.
          </p>
        </div>
      </section>

      <section className="learning-intro">
        <div className="learning-intro-icon">
          <BookOpen size={24} />
        </div>

        <div>
          <span className="learning-intro-label">
            YOUR LEARNING JOURNEY
          </span>

          <h3>Learn consistently. Improve continuously.</h3>

          <p>
            Choose a learning path, study each topic and mark it complete as
            you progress. Your progress is automatically saved.
          </p>
        </div>
      </section>

      {!selectedPath ? (
        <>
          <div className="learning-heading">
            <div>
              <h2>Explore Learning Paths</h2>
              <p>Select a path that matches your learning goals.</p>
            </div>

            <span className="learning-completion-count">
              {completedPaths}/{learningPaths.length} Completed
            </span>
          </div>

          <div className="learning-grid">
            {learningPaths.map((path) => {
              const completed = getCompletedTopics(path.id);
              const percentage = getPercentage(path);

              return (
                <article className="learning-card" key={path.id}>
                  <div className="learning-card-top">
                    <div className="learning-icon">
                      {getPathIcon(path.icon)}
                    </div>

                    <span className="learning-level">{path.level}</span>
                  </div>

                  <span className="learning-category">{path.category}</span>

                  <h3>{path.title}</h3>

                  <p className="learning-description">{path.description}</p>

                  <div className="learning-duration">
                    <span>
                      <Clock size={15} />
                      {path.duration}
                    </span>

                    <span>
                      <BookOpen size={15} />
                      {path.topics.length} Topics
                    </span>
                  </div>

                  <div className="learning-progress">
                    <div className="learning-progress-info">
                      <span>Your Progress</span>
                      <strong>{percentage}%</strong>
                    </div>

                    <div
                      className="progress-track"
                      role="progressbar"
                      aria-label={`${path.title} progress`}
                      aria-valuenow={percentage}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="progress-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>

                  <div className="learning-topics-count">
                    {completed.length} of {path.topics.length} topics completed
                  </div>

                  <button
                    type="button"
                    className="learning-button"
                    onClick={() => setSelectedPath(path)}
                  >
                    {percentage === 100
                      ? "Review Learning Path"
                      : "Explore Learning Path"}
                  </button>
                </article>
              );
            })}
          </div>
        </>
      ) : (
        <section className="selected-learning-panel">
          <div className="selected-learning-header">
            <button
              type="button"
              className="learning-back-button"
              onClick={() => setSelectedPath(null)}
            >
              <ArrowLeft size={17} />
              Back to Paths
            </button>

            <button
              type="button"
              className="learning-icon-close"
              onClick={() => setSelectedPath(null)}
              aria-label="Close learning path"
            >
              <X size={19} />
            </button>
          </div>

          <div className="selected-path-overview">
            <div className="learning-icon">
              {getPathIcon(selectedPath.icon)}
            </div>

            <span className="learning-level">{selectedPath.level}</span>

            <span className="learning-category">
              {selectedPath.category}
            </span>

            <h2>{selectedPath.title}</h2>

            <p>{selectedPath.description}</p>
          </div>

          <div className="selected-progress">
            <div className="selected-progress-info">
              <span>Your Learning Progress</span>
              <strong>{getPercentage(selectedPath)}%</strong>
            </div>

            <div
              className="progress-track"
              role="progressbar"
              aria-label="Selected learning path progress"
              aria-valuenow={getPercentage(selectedPath)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="progress-fill"
                style={{
                  width: `${getPercentage(selectedPath)}%`,
                }}
              />
            </div>
          </div>

          <div className="interactive-topics">
            <div className="learning-heading">
              <div>
                <h2>Learning Topics</h2>
                <p>Mark each topic as completed after studying it.</p>
              </div>

              <span className="learning-completion-count">
                {getCompletedTopics(selectedPath.id).length}/
                {selectedPath.topics.length}
              </span>
            </div>

            {selectedPath.topics.map((topic, index) => {
              const isCompleted = getCompletedTopics(
                selectedPath.id
              ).includes(index);

              return (
                <label
                  className={`interactive-topic ${
                    isCompleted ? "topic-completed" : ""
                  }`}
                  key={`${selectedPath.id}-${index}`}
                >
                  <span className="topic-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="topic-name">{topic}</span>

                  <span className="topic-status">
                    {isCompleted ? (
                      <CheckCircle2 size={20} />
                    ) : (
                      <span className="topic-empty-circle" />
                    )}
                  </span>

                  <input
                    type="checkbox"
                    checked={isCompleted}
                    onChange={() => toggleTopic(selectedPath.id, index)}
                    aria-label={`Mark ${topic} as completed`}
                  />
                </label>
              );
            })}
          </div>

          {getPercentage(selectedPath) === 100 && (
            <div className="course-completed-message">
              <Award size={25} />

              <div>
                <h3>Learning Path Completed!</h3>
                <p>
                  Excellent work! You have marked every topic in this learning
                  path as completed.
                </p>
              </div>
            </div>
          )}
        </section>
      )}

      <section className="learning-summary">
        <div className="learning-intro-icon">
          <Award size={24} />
        </div>

        <div>
          <span className="learning-intro-label">
            YOUR LEARNING SUMMARY
          </span>

          <h3>Keep moving forward!</h3>

          <p>
            You have completed {totalCompletedTopics} topics across{" "}
            {learningPaths.length} learning paths. Every completed topic brings
            you one step closer to your goals.
          </p>
        </div>
      </section>
    </div>
  );
}

export default LearningPaths;
