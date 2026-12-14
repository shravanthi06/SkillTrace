
import { useState } from "react";
import {
  GraduationCap,
  Mail,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
} from "lucide-react";
import "./ForgotPassword.css";

export default function ForgotPassword({ onBack }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setMessage("");

    if (!email.trim()) {
      setMessage("Please enter your registered email address.");
      return;
    }

    setSubmitted(true);
  };

  const handleBack = () => {
    setEmail("");
    setMessage("");
    setSubmitted(false);

    if (onBack) {
      onBack();
    }
  };

  return (
    <div className="forgot-page">
      <div className="forgot-brand">
        <div className="forgot-brand-icon">
          <GraduationCap size={25} />
        </div>
        <span>SkillTrace</span>
      </div>

      <div className="forgot-content">
        <div className="forgot-icon">
          {submitted ? (
            <CheckCircle2 size={32} />
          ) : (
            <KeyRound size={32} />
          )}
        </div>

        {!submitted ? (
          <>
            <span className="forgot-eyebrow">ACCOUNT RECOVERY</span>

            <h1>Forgot your password?</h1>

            <p className="forgot-description">
              Don't worry! Enter your registered email address. We'll help you
              recover access to your SkillTrace account.
            </p>

            <form className="forgot-form" onSubmit={handleSubmit}>
              <label htmlFor="forgot-email">Email Address</label>

              <div className="forgot-input-wrapper">
                <Mail size={18} />
                <input
                  id="forgot-email"
                  type="email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setMessage("");
                  }}
                />
              </div>

              {message && (
                <p className="forgot-error" role="alert">
                  {message}
                </p>
              )}

              <button type="submit" className="forgot-submit">
                Continue
                <ArrowRight size={18} />
              </button>
            </form>
          </>
        ) : (
          <div className="forgot-success">
            <span className="forgot-eyebrow">REQUEST RECEIVED</span>

            <h1>You're almost there!</h1>

            <p>
              Your email address has been entered successfully. Password reset
              email delivery will be available after backend integration.
            </p>

            <div className="forgot-email-display">
              <Mail size={18} />
              <span>{email}</span>
            </div>

            <button
              type="button"
              className="forgot-submit"
              onClick={handleBack}
            >
              Try Another Email
              <ArrowRight size={18} />
            </button>
          </div>
        )}

        <button
          type="button"
          className="forgot-back-button"
          onClick={handleBack}
        >
          <ArrowLeft size={16} />
          Back to Sign In
        </button>
      </div>

      <p className="forgot-footer">
        © 2026 SkillTrace. All rights reserved.
      </p>
    </div>
  );
}
