
import { useEffect, useState } from "react";
import {
  TrendingUp,
  Target,
  Award,
  ClipboardList,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import "./MyProgress.css";

// Get the logged-in user's unique ID.
function getCurrentUserId() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    let userId =
      user?._id ||
      user?.id ||
      user?.userId ||
      user?.email;

    // Fallback to the JWT payload if the user object has no ID.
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

// Each account gets its own assessment history.
function getResults() {
  try {
    const userId = getCurrentUserId();

    if (!userId) return [];

    const storageKey = `skillTraceResults_${userId}`;

    const saved = JSON.parse(
      localStorage.getItem(storageKey) || "[]"
    );

    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Unable to load assessment history:", error);
    return [];
  }
}

function formatDate(dateValue) {
  if (!dateValue) return "Date unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getSkillName(skill) {
  if (skill === "DSA") return "Data Structures";
  if (skill === "React") return "Web Development";
  return skill || "Unknown Skill";
}

function getScore(result) {
  if (typeof result.percentage === "number") {
    return Math.max(0, Math.min(100, result.percentage));
  }

  if (
    typeof result.score === "number" &&
    typeof result.total === "number" &&
    result.total > 0
  ) {
    return Math.round((result.score / result.total) * 100);
  }

  return 0;
}

export default function MyProgress() {
  const [results, setResults] = useState(getResults);

  useEffect(() => {
    const updateResults = () => {
      setResults(getResults());
    };

    window.addEventListener("skillTraceResultsUpdated", updateResults);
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
          results.reduce((sum, item) => sum + getScore(item), 0) /
            totalAssessments
        )
      : 0;

  const highestScore =
    totalAssessments > 0
      ? Math.max(...results.map((item) => getScore(item)))
      : 0;

  const latestAssessment =
    results.length > 0
      ? [...results].sort(
          (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
        )[0]
      : null;

  const skillMap = {};

  results.forEach((item) => {
    const skill = getSkillName(item.skill);

    if (!skillMap[skill]) {
      skillMap[skill] = {
        name: skill,
        total: 0,
        score: 0,
        attempts: 0,
      };
    }

    skillMap[skill].score += getScore(item);
    skillMap[skill].attempts += 1;
    skillMap[skill].total += 1;
  });

  const skillProgress = Object.values(skillMap).map((item) => ({
    ...item,
    average: Math.round(item.score / item.attempts),
  }));

  const chartData = [...results]
    .slice(-7)
    .map((item, index) => ({
      name: getSkillName(item.skill),
      score: getScore(item),
      attempt: index + 1,
    }));

  const sortedResults = [...results].sort(
    (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
  );

  return (
    <div className="my-progress-page">
      <div className="my-progress-heading">
        <div>
          <span className="my-progress-eyebrow">
            <TrendingUp size={15} /> YOUR LEARNING JOURNEY
          </span>
          <h1>My Progress</h1>
          <p>
            Track your assessment performance and understand how your skills
            are improving.
          </p>
        </div>
      </div>

      <section className="my-progress-stats">
        <div className="my-progress-stat-card">
          <div className="my-progress-stat-icon blue">
            <ClipboardList size={21} />
          </div>
          <div>
            <span>Total Assessments</span>
            <h2>{totalAssessments}</h2>
            <small>Assessments completed</small>
          </div>
        </div>

        <div className="my-progress-stat-card">
          <div className="my-progress-stat-icon sky">
            <Target size={21} />
          </div>
          <div>
            <span>Average Score</span>
            <h2>{averageScore}%</h2>
            <small>Across all assessments</small>
          </div>
        </div>

        <div className="my-progress-stat-card">
          <div className="my-progress-stat-icon gold">
            <Award size={21} />
          </div>
          <div>
            <span>Highest Score</span>
            <h2>{highestScore}%</h2>
            <small>Your best assessment score</small>
          </div>
        </div>

        <div className="my-progress-stat-card">
          <div className="my-progress-stat-icon lavender">
            <BarChart3 size={21} />
          </div>
          <div>
            <span>Skills Assessed</span>
            <h2>{skillProgress.length}</h2>
            <small>Different skills attempted</small>
          </div>
        </div>
      </section>

      <section className="my-progress-main-grid">
        <div className="my-progress-panel my-progress-chart-panel">
          <div className="my-progress-panel-heading">
            <div>
              <h2>Assessment Performance</h2>
              <p>Your latest assessment scores</p>
            </div>
            <span className="my-progress-chart-icon">
              <TrendingUp size={19} />
            </span>
          </div>

          {chartData.length > 0 ? (
            <div className="my-progress-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 15, right: 10, left: -20, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="4 4"
                    vertical={false}
                    stroke="#E5EEF8"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#7890AB", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: "#7890AB", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    ticks={[0, 20, 40, 60, 80, 100]}
                  />
                  <Tooltip
                    formatter={(value) => [`${value}%`, "Score"]}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #DCEBFA",
                      fontFamily: "Plus Jakarta Sans",
                    }}
                  />
                  <Bar
                    dataKey="score"
                    fill="#528FD0"
                    radius={[7, 7, 0, 0]}
                    maxBarSize={45}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="my-progress-empty-chart">
              <BarChart3 size={38} />
              <h3>No performance data yet</h3>
              <p>Complete an assessment to see your score chart here.</p>
            </div>
          )}
        </div>

        <div className="my-progress-panel my-progress-skill-panel">
          <div className="my-progress-panel-heading">
            <div>
              <h2>Skill-wise Progress</h2>
              <p>Your average score for each skill</p>
            </div>
          </div>

          {skillProgress.length > 0 ? (
            <div className="my-progress-skill-list">
              {skillProgress.map((skill) => (
                <div className="my-progress-skill-item" key={skill.name}>
                  <div className="my-progress-skill-info">
                    <div>
                      <h3>{skill.name}</h3>
                      <span>
                        {skill.attempts}{" "}
                        {skill.attempts === 1
                          ? "assessment"
                          : "assessments"}
                      </span>
                    </div>
                    <strong>{skill.average}%</strong>
                  </div>

                  <div className="my-progress-track">
                    <div
                      className="my-progress-fill"
                      style={{ width: `${skill.average}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="my-progress-empty-skills">
              <Target size={32} />
              <p>Your skill progress will appear after assessments.</p>
            </div>
          )}
        </div>
      </section>

      <section className="my-progress-panel my-progress-history-panel">
        <div className="my-progress-panel-heading">
          <div>
            <h2>Assessment History</h2>
            <p>Review your previously completed assessments</p>
          </div>
          <span className="my-progress-history-count">
            {totalAssessments} Total
          </span>
        </div>

        {sortedResults.length > 0 ? (
          <div className="my-progress-history-list">
            {sortedResults.map((item, index) => {
              const score = getScore(item);

              return (
                <div
                  className="my-progress-history-item"
                  key={item.id || `${item.skill}-${item.date}-${index}`}
                >
                  <div className="my-progress-history-icon">
                    <CheckCircle2 size={20} />
                  </div>

                  <div className="my-progress-history-details">
                    <h3>{getSkillName(item.skill)}</h3>
                    <span>
                      <CalendarDays size={13} />
                      {formatDate(item.date)}
                    </span>
                  </div>

                  <div className="my-progress-history-result">
                    <strong>{score}%</strong>
                    <span>{item.level || "Completed"}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="my-progress-empty-history">
            <div className="my-progress-empty-icon">
              <Clock size={28} />
            </div>
            <h3>Your assessment history is empty</h3>
            <p>
              Once you complete your first skill assessment, your results
              will be displayed here.
            </p>
          </div>
        )}
      </section>

      {latestAssessment && (
        <div className="my-progress-latest-note">
          <div className="my-progress-latest-icon">
            <Award size={20} />
          </div>
          <div>
            <h3>Keep moving forward!</h3>
            <p>
              Your latest assessment was in{" "}
              <strong>{getSkillName(latestAssessment.skill)}</strong>. Continue
              practising and reassess to track your improvement.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
