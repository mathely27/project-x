import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../Context/ThemeContext";
import "../Pages/Auth.css";

const GlowCursor = lazy(() => import("./GlowCursor"));

export default function AuthLayout({ title, children }) {
  const { theme } = useTheme();

  return (
    <div className="auth-page clutch-auth">
      <Suspense fallback={null}>
        <GlowCursor
          className="clutch-auth-glow"
          color="#f4b8a4"
          secondaryColor="#f4b8a4"
          intensity={1}
          trailWidth={3}
          linger={1.1}
          glow={1.1}
          hotspot={0.15}
          quality="medium"
          maxDevicePixelRatio={1.5}
          theme={theme}
          clickBurst={false}
          aria-hidden="true"
        />
      </Suspense>
      <main className="login-wrapper">
        <section className="auth-card" aria-labelledby="auth-title">
          <header className="clutch-auth-header">
            <Link className="clutch-auth-brand" to="/">Clutch</Link>
            <h1 id="auth-title">{title}</h1>
          </header>
          {children}
        </section>
      </main>
    </div>
  );
}
