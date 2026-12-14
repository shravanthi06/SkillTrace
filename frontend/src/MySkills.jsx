
import { useEffect, useState } from "react";
import {
  Brain,
  TrendingUp,
  Target,
  Award,
  BookOpen,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import "./MySkills.css";

const skillDetails = {
  Java: { icon: "☕", description: "Java programming fundamentals" },
  Python: { icon: "🐍", description: "Python programming concepts" },
  DSA: { icon: "🧠", description: "Data structures and algorithms" },
  React: { icon: "⚛️", description: "Frontend development with React" },
};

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

function getResultsStorageKey() {
  const userId = getCurrentUserId();
  return userId ? `skillTraceResults_${userId}` : null;
}

function getResults() {
  try {
    const key = getResultsStorageKey();
    if (!key) return [];

    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function MySkills() {
  const [results, setResults] = useState(getResults);

  useEffect(() => {
    const updateSkills = () => setResults(getResults());

    window.addEventListener("skillTraceResultsUpdated", updateSkills);
    window.addEventListener("storage", updateSkills);

    return () => {
      window.removeEventListener("skillTraceResultsUpdated", updateSkills);
      window.removeEventListener("storage", updateSkills);
    };
  }, []);

  const skillMap = {};

  results.forEach((result) => {
    if (!result.skill) return;

    if (!skillMap[result.skill]) {
      skillMap[result.skill] = {
        totalScore: 0,
        attempts: 0,
        highestScore: 0,
        latestDate: result.date,
      };
    }

    const score = Number(result.percentage || 0);

    skillMap[result.skill].totalScore += score;
    skillMap[result.skill].attempts += 1;

    skillMap[result.skill].highestScore = Math.max(
      skillMap[result.skill].highestScore,
      score
    );

    if (
      new Date(result.date || 0) >
      new Date(skillMap[result.skill].latestDate || 0)
    ) {
      skillMap[result.skill].latestDate = result.date;
    }
  });

  const skills = Object.entries(skillMap).map(([name, data]) => {
    const average = Math.round(data.totalScore / data.attempts);

    const details = skillDetails[name] || {
      icon: "📘",
      description: "Your assessed technical skill",
    };

    return {
      name,
      ...data,
      average,
      ...details,
      level:
        average >= 80
          ? "Advanced"
          : average >= 50
            ? "Intermediate"
            : "Beginner",
    };
  });

  const totalSkills = skills.length;

  const overallAverage =
    totalSkills > 0
      ? Math.round(
          skills.reduce((sum, skill) => sum + skill.average, 0) /
            totalSkills
        )
      : 0;

  const totalAttempts = results.length;

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="my-skills-page">
      <div className="my-skills-heading">
        <div>
          <span className="my-skills-eyebrow">
            <Sparkles size={15} />
            YOUR SKILL PROFILE
          </span>

          <h1>My Skills</h1>

          <p>
            Understand your current performance across the skills
            you have assessed.
          </p>
        </div>

        <div className="my-skills-heading-icon">
          <Brain size={32} />
        </div>
      </div>

      <div className="my-skills-stats">
        <div className="my-skills-stat-card">
          <div className="my-skills-stat-icon">
            <BookOpen size={21} />
          </div>
          <div>
            <span>Skills Assessed</span>
            <h2>{totalSkills}</h2>
          </div>
        </div>

        <div className="my-skills-stat-card">
          <div className="my-skills-stat-icon">
            <TrendingUp size={21} />
          </div>
          <div>
            <span>Overall Average</span>
            <h2>{overallAverage}%</h2>
          </div>
        </div>

        <div className="my-skills-stat-card">
          <div className="my-skills-stat-icon">
            <Target size={21} />
          </div>
          <div>
            <span>Total Attempts</span>
            <h2>{totalAttempts}</h2>
          </div>
        </div>
      </div>

      <div className="my-skills-section-heading">
        <div>
          <h2>Your Assessed Skills</h2>
          <p>
            Your scores are calculated from completed assessments.
          </p>
        </div>
        <Award size={22} />
      </div>

      {skills.length > 0 ? (
        <div className="my-skills-grid">
          {skills.map((skill) => (
            <div className="my-skill-card" key={skill.name}>
              <div className="my-skill-card-top">
                <div className="my-skill-icon">{skill.icon}</div>

                <span
                  className={`my-skill-level ${skill.level.toLowerCase()}`}
                >
                  {skill.level}
                </span>
              </div>

              <h3>{skill.name}</h3>
              <p className="my-skill-description">
                {skill.description}
              </p>

              <div className="my-skill-score">
                <div>
                  <span>Average score</span>
                  <strong>{skill.average}%</strong>
                </div>

                <div>
                  <span>Attempts</span>
                  <strong>{skill.attempts}</strong>
                </div>
              </div>

              <div className="my-skill-progress-track">
                <div
                  className="my-skill-progress-fill"
                  style={{ width: `${skill.average}%` }}
                />
              </div>

              <div className="my-skill-footer">
                <span>
                  <RefreshCw size={13} />
                  Highest: {skill.highestScore}%
                </span>

                <span>{formatDate(skill.latestDate)}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="my-skills-empty">
          <div className="my-skills-empty-icon">
            <Brain size={34} />
          </div>

          <h3>Your skill profile is waiting!</h3>

          <p>
            Complete your first skill assessment. Your skills,
            scores and performance levels will appear here
            automatically.
          </p>
        </div>
      )}

      <div className="my-skills-note">
        <Sparkles size={19} />
        <div>
          <h3>Keep improving your skills</h3>
          <p>
            Reassess your skills after practising. Your average
            scores and attempt history will help you monitor
            your progress over time.
          </p>
        </div>
      </div>
    </div>
  );
}

export default MySkills;
