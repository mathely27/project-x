import "../Pages/Auth.css";

export default function AuthLayout({ title, background, children }) {
  return (
    <div className="auth-page clutch-auth">
      {background}
      <main className="login-wrapper">
        <section className="auth-card" aria-labelledby="auth-title">
          <header className="clutch-auth-header">
            <h1 id="auth-title">{title}</h1>
          </header>
          {children}
        </section>
      </main>
    </div>
  );
}
