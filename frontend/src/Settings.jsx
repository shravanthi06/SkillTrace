
import { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  Bell,
  Palette,
  ShieldCheck,
  Moon,
  Sun,
  Mail,
  Clock,
  RotateCcw,
  Save,
} from "lucide-react";
import "./Settings.css";

const SETTINGS_KEY = "skillTraceSettings";

const defaultSettings = {
  emailNotifications: true,
  assessmentReminders: true,
  learningReminders: true,
  weeklySummary: false,
  theme: "light",
  reminderTime: "18:00",
  showProgress: true,
};

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
    return saved ? { ...defaultSettings, ...saved } : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

export default function Settings({ onThemeChange }) {
  const [settings, setSettings] = useState(loadSettings);
  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  const updateSetting = (name, value) => {
    setSettings((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === "theme" && onThemeChange) {
      onThemeChange(value);
    }

    setSavedMessage("");
  };

  const handleSave = () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    setSavedMessage("Your preferences have been saved.");
  };

  const handleReset = () => {
    setSettings(defaultSettings);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(defaultSettings));

    if (onThemeChange) {
      onThemeChange("light");
    }

    setSavedMessage("Your preferences have been reset.");
  };

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <span className="settings-eyebrow">
          <SettingsIcon size={15} /> PERSONALIZE YOUR EXPERIENCE
        </span>
        <h1>Settings</h1>
        <p>Manage your preferences and customize your SkillTrace experience.</p>
      </div>

      {savedMessage && (
        <div className="settings-success-message">
          <Save size={16} />
          {savedMessage}
        </div>
      )}

      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-section-icon">
            <Bell size={20} />
          </div>
          <div>
            <h2>Notifications</h2>
            <p>Choose which updates you want to receive.</p>
          </div>
        </div>

        <div className="settings-options">
          {[
            {
              name: "emailNotifications",
              title: "Email Notifications",
              description: "Receive important updates through email.",
            },
            {
              name: "assessmentReminders",
              title: "Assessment Reminders",
              description: "Get reminders to complete your skill assessments.",
            },
            {
              name: "learningReminders",
              title: "Learning Reminders",
              description: "Stay consistent with your learning paths.",
            },
            {
              name: "weeklySummary",
              title: "Weekly Progress Summary",
              description: "Review your learning activity every week.",
            },
          ].map((item) => (
            <div className="settings-option" key={item.name}>
              <div className="settings-option-info">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>

              <label className="settings-switch">
                <input
                  type="checkbox"
                  checked={settings[item.name]}
                  onChange={(event) =>
                    updateSetting(item.name, event.target.checked)
                  }
                />
                <span className="settings-switch-slider" />
              </label>
            </div>
          ))}
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-section-icon">
            <Palette size={20} />
          </div>
          <div>
            <h2>Appearance</h2>
            <p>Choose how SkillTrace looks on your device.</p>
          </div>
        </div>

        <div className="settings-theme-options">
          <button
            type="button"
            className={`settings-theme-card ${
              settings.theme === "light" ? "selected" : ""
            }`}
            onClick={() => updateSetting("theme", "light")}
          >
            <div className="settings-theme-preview light-preview">
              <Sun size={24} />
              <div />
              <div />
            </div>
            <span>Light Mode</span>
            {settings.theme === "light" && (
              <span className="settings-theme-selected">Selected</span>
            )}
          </button>

          <button
            type="button"
            className={`settings-theme-card ${
              settings.theme === "dark" ? "selected" : ""
            }`}
            onClick={() => updateSetting("theme", "dark")}
          >
            <div className="settings-theme-preview dark-preview">
              <Moon size={24} />
              <div />
              <div />
            </div>
            <span>Dark Mode</span>
            {settings.theme === "dark" && (
              <span className="settings-theme-selected">Selected</span>
            )}
          </button>
        </div>

        <p className="settings-note">
          Your selected theme is applied across the SkillTrace application and
          saved in this browser.
        </p>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-section-icon">
            <Clock size={20} />
          </div>
          <div>
            <h2>Learning Schedule</h2>
            <p>Set your preferred time for learning reminders.</p>
          </div>
        </div>

        <div className="settings-option settings-reminder-option">
          <div className="settings-option-info">
            <h3>Preferred Reminder Time</h3>
            <p>Choose a time that works best for your study routine.</p>
          </div>

          <input
            className="settings-time-input"
            type="time"
            value={settings.reminderTime}
            onChange={(event) =>
              updateSetting("reminderTime", event.target.value)
            }
          />
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-section-heading">
          <div className="settings-section-icon">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h2>Privacy & Progress</h2>
            <p>Manage how your learning progress is displayed.</p>
          </div>
        </div>

        <div className="settings-option">
          <div className="settings-option-info">
            <h3>Show Learning Progress</h3>
            <p>Allow your progress to appear in your dashboard.</p>
          </div>

          <label className="settings-switch">
            <input
              type="checkbox"
              checked={settings.showProgress}
              onChange={(event) =>
                updateSetting("showProgress", event.target.checked)
              }
            />
            <span className="settings-switch-slider" />
          </label>
        </div>

        <div className="settings-privacy-info">
          <Mail size={17} />
          <p>
            Your preferences are currently stored in this browser. Account-level
            privacy and email settings will require backend integration.
          </p>
        </div>
      </section>

      <div className="settings-footer">
        <button
          type="button"
          className="settings-reset-button"
          onClick={handleReset}
        >
          <RotateCcw size={16} />
          Reset Preferences
        </button>

        <button
          type="button"
          className="settings-save-button"
          onClick={handleSave}
        >
          <Save size={16} />
          Save Preferences
        </button>
      </div>
    </div>
  );
}
