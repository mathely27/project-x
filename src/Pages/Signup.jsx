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
import { usernameCredentials } from "../lib/usernameAuth";

import "./Signup.css";

export default function Signup() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setError("");
    const credentials = usernameCredentials(username);
    if (!credentials) {
      setError("Use 3–24 letters, numbers, or underscores for your username.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error: signupError } = await supabase.auth.signUp({
        email: credentials.email,
        password,
        options: { data: { stageName: credentials.username } },
      });

      if (signupError) {
        const duplicate = ["user_already_exists", "email_exists"].includes(signupError.code);
        setError(duplicate ? "That username is already taken." : signupError.message);
        return;
      }

      if (!data.session) {
        setError("Username signup is unavailable. Please contact the app owner.");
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
        <section className="auth-card signup-card">
          <form onSubmit={handleSubmit} noValidate>
            <label className="auth-input">
              <UserRound size={20} />
              <input
                type="text"
                placeholder="Username"
                aria-label="Username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={username}
                onChange={(event) => {
                  setUsername(event.target.value);
                  setError("");
                }}
                required
              />
            </label>

            <label className="auth-input">
              <LockKeyhole size={20} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password (minimum 8 characters)"
                aria-label="Password"
                autoComplete="new-password"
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
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </label>

            {error && (
              <p className="auth-form-message auth-form-error" role="alert">
                {error}
              </p>
            )}

            <button className="auth-primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Signing up…" : "Sign Up"}
              <ArrowRight size={19} />
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{" "}
            <button type="button" onClick={() => navigate("/login")}>
              Login
            </button>
          </p>
        </section>
      </main>
    </div>
  );
}
