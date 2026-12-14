
import { useState } from "react";
import {
  GraduationCap,
  UserRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import "./Signup.css";

const API_URL = "http://localhost:5000/api/auth";

export default function Signup({ onLogin, onSignup }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "",
    year: "",
    password: "",
    confirmPassword: "",
  });

  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.department ||
      !formData.year ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      setMessageType("error");
      setMessage("Please fill in all the required fields.");
      return;
    }

    if (formData.password.length < 8) {
      setMessageType("error");
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setMessageType("error");
      setMessage("Passwords do not match.");
      return;
    }

    if (!agreeTerms) {
      setMessageType("error");
      setMessage("Please accept the terms and conditions.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          department: formData.department,
          year: formData.year,
          password: formData.password,
        }),
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Unable to create your account. Please try again."
        );
      }

      const token = result.token || result.data?.token;
      const user = result.user || result.data?.user;

      if (token) {
        sessionStorage.setItem("skillTraceToken", token);
      }

      if (user) {
        sessionStorage.setItem("skillTraceUser", JSON.stringify(user));
      }

      setMessageType("success");
      setMessage("Account created successfully! Opening your dashboard...");

      if (onSignup) {
         onSignup(result);
      }
    } catch (error) {
      setMessageType("error");
      setMessage(
        error.message || "Could not connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <section className="signup-left">
        <div className="signup-brand">
          <div className="signup-brand-icon">
            <GraduationCap size={24} />
          </div>
          <span>SkillTrace</span>
        </div>

        <div className="signup-welcome">
          <span className="signup-eyebrow">YOUR LEARNING JOURNEY STARTS HERE</span>
          <h1>
            Build skills.
            <br />
            Track progress.
            <br />
            <span>Reach your goals.</span>
          </h1>
          <p>
            Create your account and take control of your learning journey with
            skill assessments, personalized learning paths, and progress
            tracking.
          </p>

          <div className="signup-benefits">
            <div>
              <CheckCircle2 size={18} />
              <span>Assess your skills and discover your strengths</span>
            </div>
            <div>
              <CheckCircle2 size={18} />
              <span>Follow personalized learning paths</span>
            </div>
            <div>
              <CheckCircle2 size={18} />
              <span>Track your growth in one place</span>
            </div>
          </div>
        </div>

        <p className="signup-left-footer">
          © 2026 SkillTrace. Learn. Assess. Grow.
        </p>
      </section>

      <section className="signup-right">
        <div className="signup-form-container">
          <div className="signup-mobile-brand">
            <GraduationCap size={25} />
            <span>SkillTrace</span>
          </div>

          <div className="signup-heading">
            <span>GET STARTED FOR FREE</span>
            <h2>Create your account</h2>
            <p>Enter your details to join SkillTrace.</p>
          </div>

          <form className="signup-form" onSubmit={handleSubmit}>
            <div className="signup-field">
              <label htmlFor="signup-name">Full Name</label>
              <div className="signup-input-wrapper">
                <UserRound size={17} />
                <input
                  id="signup-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  autoComplete="name"
                />
              </div>
            </div>

            <div className="signup-field">
              <label htmlFor="signup-email">Email Address</label>
              <div className="signup-input-wrapper">
                <Mail size={17} />
                <input
                  id="signup-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="signup-form-row">
              <div className="signup-field">
                <label htmlFor="signup-department">Department</label>
                <select
                  id="signup-department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                >
                  <option value="">Select department</option>
                  <option value="Information Technology">
                    Information Technology
                  </option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Electronics and Communication">
                    Electronics and Communication
                  </option>
                  <option value="Electrical and Electronics">
                    Electrical and Electronics
                  </option>
                  <option value="Mechanical">Mechanical</option>
                  <option value="Civil">Civil</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="signup-field">
                <label htmlFor="signup-year">Year of Study</label>
                <select
                  id="signup-year"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                >
                  <option value="">Select year</option>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                  
                </select>
              </div>
            </div>

            <div className="signup-field">
              <label htmlFor="signup-password">Password</label>
              <div className="signup-input-wrapper">
                <Lock size={17} />
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password (minimum 8 characters)"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="signup-password-toggle"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="signup-field">
              <label htmlFor="signup-confirm-password">Confirm Password</label>
              <div className="signup-input-wrapper">
                <Lock size={17} />
                <input
                  id="signup-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Enter your password again"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="signup-password-toggle"
                  onClick={() =>
                    setShowConfirmPassword((value) => !value)
                  }
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            <label className="signup-terms">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(event) => setAgreeTerms(event.target.checked)}
              />
              <span>
                I agree to the terms and conditions and privacy policy.
              </span>
            </label>

            {message && (
              <div className={`signup-message ${messageType}`} role="alert">
                {message}
              </div>
            )}

            <button
              type="submit"
              className="signup-submit-button"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="signup-login-link">
            Already have an account?
            <button type="button" onClick={onLogin}>
              Sign In
            </button>
          </p>

          <p className="signup-bottom-note">
            Your learning journey, all in one place.
          </p>
        </div>
      </section>
    </div>
  );
}
