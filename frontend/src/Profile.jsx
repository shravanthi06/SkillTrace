
import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  GraduationCap,
  CalendarDays,
  Pencil,
  Save,
  X,
  Award,
  Target,
  BookOpen,
  ClipboardList,
  Camera,
} from "lucide-react";
import "./Profile.css";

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

function getProfileKey() {
  const userId = getCurrentUserId();
  return userId ? `skillTraceProfile_${userId}` : null;
}

function getResultsKey() {
  const userId = getCurrentUserId();
  return userId ? `skillTraceResults_${userId}` : null;
}

const defaultProfile = {
  name: "Student",
  email: "",
  college: "",
  department: "",
  year: "",
  bio: "Learning, improving, and building my skills with SkillTrace.",
};

function loadProfile() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null") || {};
    const key = getProfileKey();
    const saved = key ? JSON.parse(localStorage.getItem(key) || "null") : null;
    return {
      ...defaultProfile,
      name: user.name || defaultProfile.name,
      email: user.email || defaultProfile.email,
      department: user.department || defaultProfile.department,
      year: user.year || defaultProfile.year,
      ...(saved || {}),
    };
  } catch {
    return { ...defaultProfile };
  }
}

function loadResults() {
  try {
    const key = getResultsKey();
    if (!key) return [];
    const saved = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function getPercentage(result) {
  if (typeof result.percentage === "number") return result.percentage;

  if (
    typeof result.score === "number" &&
    typeof result.total === "number" &&
    result.total > 0
  ) {
    return Math.round((result.score / result.total) * 100);
  }

  return 0;
}

export default function Profile() {
  const [profile, setProfile] = useState(loadProfile);
  const [formData, setFormData] = useState(loadProfile);
  const [results, setResults] = useState(loadResults);
  const [isEditing, setIsEditing] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    const updateResults = () => setResults(loadResults());

    window.addEventListener("skillTraceResultsUpdated", updateResults);
    window.addEventListener("storage", updateResults);

    return () => {
      window.removeEventListener("skillTraceResultsUpdated", updateResults);
      window.removeEventListener("storage", updateResults);
    };
  }, []);

  const averageScore =
    results.length > 0
      ? Math.round(
          results.reduce((sum, item) => sum + getPercentage(item), 0) /
            results.length
        )
      : 0;

  const skillsAssessed = new Set(results.map((item) => item.skill)).size;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleEdit = () => {
    setFormData({ ...profile });
    setSavedMessage("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormData({ ...profile });
    setIsEditing(false);
  };

  const handleSave = (event) => {
    event.preventDefault();

    const updatedProfile = {
      ...formData,
      name: formData.name.trim() || "Student",
      email: formData.email.trim(),
    };

    setProfile(updatedProfile);
    const profileKey = getProfileKey();
    if (profileKey) {
      localStorage.setItem(profileKey, JSON.stringify(updatedProfile));
    }
    setIsEditing(false);
    setSavedMessage("Your profile has been updated successfully.");

    window.dispatchEvent(new Event("skillTraceProfileUpdated"));

    window.setTimeout(() => {
      setSavedMessage("");
    }, 3000);
  };

  const skillNames = [...new Set(results.map((item) => item.skill))];

  const formatSkill = (skill) => {
    if (skill === "DSA") return "Data Structures";
    if (skill === "React") return "React";
    return skill;
  };

  return (
    <div className="profile-page">
      <div className="profile-heading">
        <div>
          <span className="profile-eyebrow">
            <UserRound size={15} /> YOUR ACCOUNT
          </span>
          <h1>My Profile</h1>
          <p>Manage your personal information and learning overview.</p>
        </div>

        {!isEditing && (
          <button className="profile-edit-button" onClick={handleEdit}>
            <Pencil size={16} />
            Edit Profile
          </button>
        )}
      </div>

      {savedMessage && (
        <div className="profile-success-message">
          <Award size={17} />
          {savedMessage}
        </div>
      )}

      <section className="profile-main-card">
        <div className="profile-cover" />

        <div className="profile-main-content">
          <div className="profile-avatar">
            <UserRound size={38} />
            <span className="profile-avatar-camera">
              <Camera size={13} />
            </span>
          </div>

          <div className="profile-identity">
            <h2>{profile.name}</h2>
            <p>{profile.department || "Student"}</p>
          </div>

          <div className="profile-member-tag">
            <GraduationCap size={15} />
            SkillTrace Student
          </div>
        </div>
      </section>

      <section className="profile-stat-grid">
        <div className="profile-stat-card">
          <div className="profile-stat-icon">
            <ClipboardList size={20} />
          </div>
          <div>
            <span>Assessments</span>
            <h3>{results.length}</h3>
          </div>
        </div>

        <div className="profile-stat-card">
          <div className="profile-stat-icon">
            <Target size={20} />
          </div>
          <div>
            <span>Average Score</span>
            <h3>{averageScore}%</h3>
          </div>
        </div>

        <div className="profile-stat-card">
          <div className="profile-stat-icon">
            <BookOpen size={20} />
          </div>
          <div>
            <span>Skills Assessed</span>
            <h3>{skillsAssessed}</h3>
          </div>
        </div>
      </section>

      <section className="profile-content-grid">
        <div className="profile-info-card">
          <div className="profile-section-heading">
            <div>
              <h2>Personal Information</h2>
              <p>Your student profile details</p>
            </div>
          </div>

          <form onSubmit={handleSave}>
            <div className="profile-form-grid">
              <div className="profile-field">
                <label htmlFor="profile-name">Full Name</label>
                <div className="profile-input-wrapper">
                  <UserRound size={16} />
                  <input
                    id="profile-name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!isEditing}
                    required
                  />
                </div>
              </div>

              <div className="profile-field">
                <label htmlFor="profile-email">Email Address</label>
                <div className="profile-input-wrapper">
                  <Mail size={16} />
                  <input
                    id="profile-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!isEditing}
                    required
                  />
                </div>
              </div>

              <div className="profile-field">
                <label htmlFor="profile-college">College</label>
                <div className="profile-input-wrapper">
                  <GraduationCap size={16} />
                  <input
                    id="profile-college"
                    name="college"
                    placeholder="Enter your college name"
                    value={formData.college}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>
              </div>

              <div className="profile-field">
                <label htmlFor="profile-department">Department</label>
                <div className="profile-input-wrapper">
                  <BookOpen size={16} />
                  <input
                    id="profile-department"
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    disabled={!isEditing}
                  />
                </div>
              </div>

              <div className="profile-field">
                <label htmlFor="profile-year">Academic Year</label>
                <div className="profile-input-wrapper">
                  <CalendarDays size={16} />
                  <select
                    id="profile-year"
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                    disabled={!isEditing}
                  >
                    <option>1st Year</option>
                    <option>2nd Year</option>
                    <option>3rd Year</option>
                    <option>4th Year</option>
                    <option>Graduate</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="profile-field profile-bio-field">
              <label htmlFor="profile-bio">About Me</label>
              <textarea
                id="profile-bio"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                disabled={!isEditing}
                rows={3}
                placeholder="Write something about yourself..."
              />
            </div>

            {isEditing && (
              <div className="profile-form-actions">
                <button
                  type="button"
                  className="profile-cancel-button"
                  onClick={handleCancel}
                >
                  <X size={16} />
                  Cancel
                </button>

                <button type="submit" className="profile-save-button">
                  <Save size={16} />
                  Save Changes
                </button>
              </div>
            )}
          </form>
        </div>

        <div className="profile-side-card">
          <div className="profile-section-heading">
            <div>
              <h2>My Skills</h2>
              <p>Skills you've assessed</p>
            </div>
          </div>

          {skillNames.length > 0 ? (
            <div className="profile-skill-list">
              {skillNames.map((skill) => (
                <div className="profile-skill-item" key={skill}>
                  <span className="profile-skill-dot" />
                  <span>{formatSkill(skill)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="profile-no-skills">
              <Target size={27} />
              <p>Your assessed skills will appear here.</p>
            </div>
          )}

          <div className="profile-side-divider" />

          <div className="profile-learning-note">
            <div className="profile-learning-icon">
              <GraduationCap size={19} />
            </div>
            <div>
              <h3>Keep Learning</h3>
              <p>
                Take assessments regularly and follow your learning paths to
                build stronger skills.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
