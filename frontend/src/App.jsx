
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Brain, Target, BookOpen, TrendingUp,
  Settings as SettingsIcon, Bell, Menu, X, Sparkles,
  CircleHelp, UserRound, LogOut,
} from "lucide-react";

import Dashboard from "./Dashboard";
import Assessment from "./Assessment";
import MySkills from "./MySkills";
import LearningPaths from "./LearningPaths";
import MyProgress from "./MyProgress";
import Notifications from "./Notifications";
import Profile from "./Profile";
import Settings from "./Settings";
import AIAssistant from "./AIAssistant";
import Help from "./Help";

import Login from "./Login";
import Signup from "./Signup";

import "./App.css";
import "./Theme.css";

const navigationItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Skill Assessment", icon: Brain },
  { name: "My Skills", icon: Target },
  { name: "Learning Paths", icon: BookOpen },
  { name: "My Progress", icon: TrendingUp },
];

const supportItems = [
  { name: "AI Assistant", icon: Sparkles },
  { name: "Notifications", icon: Bell },
  { name: "Profile", icon: UserRound },
  { name: "Settings", icon: SettingsIcon },
  { name: "Help", icon: CircleHelp },
];

function getUserId(user) {
  return user?._id || user?.id || user?.userId || user?.email || null;
}

function getSavedTheme(userId) {
  try {
    const savedSettings = JSON.parse(
      localStorage.getItem(`skillTraceSettings_${userId}`) || "null"
    );
    return savedSettings?.theme === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authPage, setAuthPage] = useState("login");

  const [token, setToken] = useState(
    () => localStorage.getItem("token")
  );

  const [student, setStudent] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  const userId = getUserId(student);
  const isLoggedIn = Boolean(token);

  const [theme, setTheme] = useState(() => getSavedTheme(userId));

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!userId) return;
    setTheme(getSavedTheme(userId));
  }, [userId]);

  const navigateTo = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
  };

  const handleAuthSuccess = (authData) => {
    const newToken = authData?.token || authData?.data?.token;
    const newUser = authData?.user || authData?.data?.user || null;

    if (!newToken) {
      throw new Error("Authentication succeeded, but no token was returned.");
    }

    localStorage.setItem("token", newToken);

    if (newUser) {
      localStorage.setItem("user", JSON.stringify(newUser));
    }

    setToken(newToken);
    setStudent(newUser);
    setActivePage("Dashboard");
    setSidebarOpen(false);
    setAuthPage("login");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setStudent(null);
    setActivePage("Dashboard");
    setSidebarOpen(false);
    setAuthPage("login");
    setTheme("light");
  };

  const renderAuthPage = () => {
    if (authPage === "signup") {
      return (
        <Signup
          onLogin={() => setAuthPage("login")}
          onSignup={handleAuthSuccess}
        />
      );
    }

    return (
      <Login
        onLogin={handleAuthSuccess}
        onSignup={() => setAuthPage("signup")}
      />
    );
  };

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard key={userId} />;
      case "Skill Assessment":
        return <Assessment key={userId} />;
      case "My Skills":
        return <MySkills key={userId} />;
      case "Learning Paths":
        return <LearningPaths key={userId} />;
      case "My Progress":
        return <MyProgress key={userId} />;
      case "Notifications":
        return <Notifications key={userId} />;
      case "AI Assistant":
        return <AIAssistant key={userId} />;
      case "Profile":
        return <Profile key={userId} />;
      case "Settings":
        return <Settings key={userId} onThemeChange={setTheme} />;
      case "Help":
        return <Help key={userId} />;
      default:
        return <Dashboard key={userId} />;
    }
  };

  if (!isLoggedIn) {
    return <div className="auth-container">{renderAuthPage()}</div>;
  }

  return (
    <div className={`app-container app-theme-${theme}`}>
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">
            <Brain size={25} />
          </div>

          <div>
            <h2>SkillTrace</h2>
            <span>Learn. Assess. Grow.</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        <div className="sidebar-menu">
          <p className="menu-heading">MAIN MENU</p>

          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`menu-item ${activePage === item.name ? "active" : ""}`}
                onClick={() => navigateTo(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}

          <p className="menu-heading support-heading">WORKSPACE</p>

          {supportItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`menu-item ${activePage === item.name ? "active" : ""}`}
                onClick={() => navigateTo(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <div className="profile-avatar">
              {student?.name
                ? student.name.trim().charAt(0).toUpperCase()
                : "ST"}
            </div>

            <div className="profile-details">
              <strong>{student?.name || "Student"}</strong>
              <span>{student?.department || "SkillTrace Learner"}</span>
            </div>
          </div>

          <button
            className="menu-item logout-button"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="top-navbar">
          <div className="navbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={23} />
            </button>

            <div className="breadcrumb">
              <span>Pages</span>
              <span className="breadcrumb-divider">/</span>
              <strong>{activePage}</strong>
            </div>
          </div>

          <div className="navbar-right">
            <button
              className="notification-button"
              onClick={() => navigateTo("Notifications")}
              aria-label="View notifications"
            >
              <Bell size={20} />
            </button>

            <button
              className="navbar-avatar"
              onClick={() => navigateTo("Profile")}
              aria-label="Open profile"
            >
              {student?.name
                ? student.name.trim().charAt(0).toUpperCase()
                : "ST"}
            </button>
          </div>
        </header>

        <div className="main-page">{renderPage()}</div>
      </main>
    </div>
  );
}

export default App;
