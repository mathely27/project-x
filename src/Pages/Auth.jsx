import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

import { supabase } from "../lib/supabaseClient";
import { usernameCredentials } from "../lib/usernameAuth";
import "./Auth.css";

export default function Auth() {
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

    if (!credentials || !password) {
      setError("Enter a valid username and your password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password,
      });

      if (loginError) {
        setError(loginError.code === "invalid_credentials"
          ? "Incorrect username or password."
          : loginError.message);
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
    <div className="auth-page clutch-login">
      <main className="login-wrapper">
        <section className="auth-card" aria-labelledby="login-title">
          <header className="clutch-login-header">
            <Link className="clutch-login-brand" to="/">Clutch</Link>
            <h1 id="login-title">Log in</h1>
          </header>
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

            {error && (
              <p
                className="auth-form-message auth-form-error"
                role="alert"
              >
                {error}
              </p>
            )}

            <button className="auth-primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Logging in…" : "Log in"}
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
