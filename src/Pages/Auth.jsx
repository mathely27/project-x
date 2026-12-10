import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

import { supabase } from "../lib/supabaseClient";
import "./Auth.css";

export default function Auth() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setError("");
    const enteredEmail = email.trim().toLowerCase();

    if (!enteredEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email: enteredEmail,
        password,
      });

      if (loginError) {
        setError(loginError.message);
        return;
      }

      navigate("/dashboard", { replace: true });
    } catch {
      setError("Could not connect. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <main className="login-wrapper">
        <section className="auth-card">
          <form onSubmit={handleSubmit} noValidate>
            <label className="auth-input">
              <UserRound size={20} />
              <input
                type="email"
                placeholder="Email"
                aria-label="Email"
                autoComplete="username"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                }}
                required
              />
            </label>

            <label className="auth-input">
              <LockKeyhole size={20} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                aria-label="Password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </label>

            <div className="auth-options">
              <button
                type="button"
                className="auth-link"
                onClick={() =>
                  setError("Password reset is not available yet.")
                }
              >
                Forgot password?
              </button>
            </div>

            {error && (
              <p
                className="auth-form-message auth-form-error"
                role="alert"
              >
                {error}
              </p>
            )}

            <button className="auth-primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Logging in…" : "Login"}
              <ArrowRight size={19} />
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account?{" "}
            <button
              type="button"
              onClick={() => navigate("/signup")}
            >
              Sign Up
            </button>
          </p>
        </section>
      </main>
    </div>
  );
}