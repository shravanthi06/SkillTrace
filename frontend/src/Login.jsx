
import { useState } from "react";
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import "./Login.css";

const API_URL = "http://localhost:5000/api/auth";

export default function Login({ onLogin, onSignup }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Invalid email or password.");
      }

      const token = result.token || result.data?.token;
      const user = result.user || result.data?.user;

      if (!token) {
        throw new Error("Login response did not contain an authentication token.");
      }

      sessionStorage.setItem("skillTraceToken", token);

      if (user) {
        sessionStorage.setItem("skillTraceUser", JSON.stringify(user));
      }

      if (onLogin) {
        onLogin(result);
      }
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* LEFT SIDE */}
      <section className="login-left">
        <div className="login-brand">
          <div className="login-brand-icon">
            <GraduationCap size={24} />
          </div>
          <span>SkillTrace</span>
        </div>

        <div className="login-welcome">
          <span className="login-eyebrow">
            <Sparkles size={14} />
            YOUR PERSONAL SKILL DEVELOPMENT PLATFORM
          </span>

          <h1>
            Turn your skills
            <br />
            into <span>opportunities.</span>
          </h1>

          <p>
            Discover your strengths, identify skill gaps, and build a
            personalized learning journey to achieve your career goals.
          </p>

          <div className="login-feature-list">
            <div>
              <div className="login-feature-number">
                <BrainIcon />
              </div>
              <p>Test and evaluate your technical skills</p>
            </div>

            <div>
              <div className="login-feature-number">
                <Target size={18} />
              </div>
              <p>Follow personalized learning roadmaps</p>
            </div>

            <div>
              <div className="login-feature-number">
                <TrendingUp size={18} />
              </div>
              <p>Measure your progress and improve continuously</p>
            </div>
          </div>
        </div>

        <p className="login-left-footer">
          © 2026 SkillTrace. Learn. Assess. Grow.
        </p>
      </section>

      {/* RIGHT SIDE */}
      <section className="login-right">
        <div className="login-form-container">
          <div className="login-mobile-brand">
            <GraduationCap size={25} />
            <span>SkillTrace</span>
          </div>

          <div className="login-form-heading">
            <span>WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p>
              Enter your credentials to continue your learning journey.
            </p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-field">
              <label htmlFor="login-email">Email Address</label>

              <div className="login-input-wrapper">
                <Mail size={18} />
                <input
                  id="login-email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="login-field">
              <label htmlFor="login-password">Password</label>

              <div className="login-input-wrapper">
                <Lock size={18} />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="login-form-options">
              <label className="login-remember">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                />
                <span>Remember me</span>
              </label>

            </div>

            {error && (
              <div className="login-error-message" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-submit-button"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="login-signup-link">
            Don't have an account?
            <button type="button" onClick={onSignup}>
              Create Account
            </button>
          </p>

          <p className="login-bottom-note">
            Your skills. Your goals. Your growth.
          </p>

          <p className="login-copyright">
            Secure access to your SkillTrace account.
          </p>
        </div>
      </section>
    </div>
  );
}

function BrainIcon() {
  return <Sparkles size={18} />;
}
