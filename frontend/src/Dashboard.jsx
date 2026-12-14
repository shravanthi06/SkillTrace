
import { useEffect, useState } from "react";
import {
  Brain,
  Target,
  TrendingUp,
  Award,
  ArrowRight,
  Clock,
  Sparkles,
  BookOpen,
  CheckCircle2,
} from "lucide-react";
import "./Dashboard.css";

const initialSkills = [
  {
    name: "Java",
    level: "Beginner",
    percentage: 0,
    icon: "☕",
  },
  {
    name: "Data Structures",
    level: "Learning",
    percentage: 0,
    icon: "🧠",
  },
  {
    name: "Web Development",
    level: "Learning",
    percentage: 0,
    icon: "🌐",
  },
];

function getCurrentUserId() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    let userId = user?._id || user?.id || user?.userId || user?.email;
    if (!userId) {
      const token = localStorage.getItem("token");
      if (token) {
        const part = token.split(".")[1];
        if (part) {
          const payload = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/")));
          userId = payload.id || payload._id || payload.userId || payload.sub || payload.email;
        }
      }
    }
    return userId ? String(userId) : null;
  } catch (error) {
    console.error("Unable to identify logged-in user:", error);
    return null;
  }
}

function readResults() {
  try {
    const userId = getCurrentUserId();
    if (!userId) return [];
    const results = JSON.parse(
      localStorage.getItem(`skillTraceResults_${userId}`) || "[]"
    );
    return Array.isArray(results) ? results : [];
  } catch (error) {
    console.error("Unable to load dashboard results:", error);
    return [];
  }
}

function Dashboard() {
  const [results, setResults] = useState(readResults);

  useEffect(() => {
    const updateResults = () => {
      setResults(readResults());
    };

    window.addEventListener(
      "skillTraceResultsUpdated",
      updateResults
    );

    window.addEventListener("storage", updateResults);

    return () => {
      window.removeEventListener(
        "skillTraceResultsUpdated",
        updateResults
      );

      window.removeEventListener("storage", updateResults);
    };
  }, []);

  const totalAssessments = results.length;

  const averageScore =
    totalAssessments > 0
      ? Math.round(
          results.reduce(
            (total, result) =>
              total + Number(result.percentage || 0),
            0
          ) / totalAssessments
        )
      : 0;

  const assessedSkills = new Set(
    results.map((result) => result.skill)
  ).size;

  const recentActivity = [...results]
    .reverse()
    .slice(0, 5);

  const skillSummary = {};

  results.forEach((result) => {
    if (!skillSummary[result.skill]) {
      skillSummary[result.skill] = {
        total: 0,
        score: 0,
        attempts: 0,
      };
    }

    skillSummary[result.skill].score += Number(
      result.percentage || 0
    );

    skillSummary[result.skill].attempts += 1;
    skillSummary[result.skill].total += 1;
  });

  const skills = initialSkills.map((skill) => {
    const matchingSkill = Object.keys(skillSummary).find(
      (name) =>
        name.toLowerCase() === skill.name.toLowerCase() ||
        (skill.name === "Data Structures" &&
          name.toLowerCase() === "dsa") ||
        (skill.name === "Web Development" &&
          name.toLowerCase() === "react")
    );

    if (!matchingSkill) {
      return skill;
    }

    const average = Math.round(
      skillSummary[matchingSkill].score /
        skillSummary[matchingSkill].attempts
    );

    return {
      ...skill,
      percentage: average,
      level:
        average >= 80
          ? "Advanced"
          : average >= 50
            ? "Intermediate"
            : "Beginner",
    };
  });

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <span className="dashboard-eyebrow">
            <Sparkles size={15} />
            YOUR LEARNING JOURNEY
          </span>

          <h1>Welcome to SkillTrace!</h1>

          <p>
            Understand your skills, discover your gaps and
            take the next step towards your goals.
          </p>
        </div>

        <div className="dashboard-welcome-icon">
          <Brain size={36} />
        </div>
      </section>

      <section className="dashboard-stats">
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon blue">
            <Target size={22} />
          </div>

          <div>
            <span>Total Assessments</span>
            <h2>{totalAssessments}</h2>
            <p>Assessments completed</p>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon light">
            <TrendingUp size={22} />
          </div>

          <div>
            <span>Average Score</span>
            <h2>{averageScore}%</h2>
            <p>Across all assessments</p>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon navy">
            <BookOpen size={22} />
          </div>

          <div>
            <span>Skills Assessed</span>
            <h2>{assessedSkills}</h2>
            <p>Different skills tested</p>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon pale">
            <Award size={22} />
          </div>

          <div>
            <span>Learning Status</span>
            <h2>{totalAssessments > 0 ? "Active" : "Start"}</h2>
            <p>
              {totalAssessments > 0
                ? "Keep improving"
                : "Begin your journey"}
            </p>
          </div>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Your Skill Overview</h2>
            <p>Track your assessment performance</p>
          </div>

          <span className="dashboard-section-label">
            <TrendingUp size={15} />
            Performance
          </span>
        </div>

        <div className="dashboard-skills-grid">
          {skills.map((skill) => (
            <div
              className="dashboard-skill-card"
              key={skill.name}
            >
              <div className="dashboard-skill-top">
                <div className="dashboard-skill-icon">
                  {skill.icon}
                </div>

                <span className="dashboard-skill-level">
                  {skill.level}
                </span>
              </div>

              <h3>{skill.name}</h3>

              <div className="dashboard-skill-progress-info">
                <span>Average assessment score</span>
                <strong>{skill.percentage}%</strong>
              </div>

              <div className="dashboard-progress-track">
                <div
                  className="dashboard-progress-fill"
                  style={{
                    width: `${skill.percentage}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <p className="dashboard-note">
          Skill percentages represent your average assessment
          scores, not a complete measure of practical proficiency.
        </p>
      </section>

      <section className="dashboard-bottom-grid">
        <div className="dashboard-activity-card">
          <div className="dashboard-section-heading">
            <div>
              <h2>Recent Activity</h2>
              <p>Your latest assessment attempts</p>
            </div>

            <Clock size={21} />
          </div>

          {recentActivity.length > 0 ? (
            <div className="dashboard-activity-list">
              {recentActivity.map((activity) => (
                <div
                  className="dashboard-activity-item"
                  key={activity.id}
                >
                  <div className="dashboard-activity-icon">
                    <CheckCircle2 size={19} />
                  </div>

                  <div className="dashboard-activity-details">
                    <h4>{activity.skill} Assessment</h4>
                    <span>
                      {formatDate(activity.date)}
                    </span>
                  </div>

                  <strong className="dashboard-activity-score">
                    {activity.percentage}%
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="dashboard-empty-state">
              <BookOpen size={30} />
              <h3>No activity yet</h3>
              <p>
                Complete your first assessment to see your
                learning activity here.
              </p>
            </div>
          )}
        </div>

        <div className="dashboard-ai-card">
          <div className="dashboard-ai-icon">
            <Sparkles size={25} />
          </div>

          <span className="dashboard-ai-label">
            SKILLTRACE AI ASSISTANT
          </span>

          <h2>Your next step starts here.</h2>

          <p>
            Take skill assessments to identify your knowledge
            gaps. SkillTrace will help you understand what to
            improve next.
          </p>

          <div className="dashboard-ai-feature">
            <CheckCircle2 size={17} />
            <span>Identify your weaker topics</span>
          </div>

          <div className="dashboard-ai-feature">
            <CheckCircle2 size={17} />
            <span>Discover personalized learning paths</span>
          </div>

          <div className="dashboard-ai-feature">
            <CheckCircle2 size={17} />
            <span>Monitor your learning progress</span>
          </div>

          <div className="dashboard-ai-footer">
            <span>Keep learning. Keep growing.</span>
            <ArrowRight size={19} />
          </div>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
