
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import WelcomeCard from "../Components/WelcomeCard";
import StatsCard from "../Components/StatsCard";
import ActiveModules from "../Components/ActiveModules";
import "./DashboardMotion.css";

import MemoryTyping from "./MemoryTyping";
import ColorClash from "./ColorClash";
import F1Reaction from "./F1Reaction";
import CpsTest from "./CpsTest";

import { useAuth } from "../Context/AuthContext";
import { useTheme } from "../Context/ThemeContext";

import {
  LayoutDashboard,
  Keyboard,
  Mouse,
  Timer,
  Trophy,
  Search,
  Moon,
  Sun,
  Settings,
  UserCircle,
  LogOut,
} from "lucide-react";

function Dashboard() {
  const [activeMenu, setActiveMenu] = useState("dashboard");

  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const openGame = (game) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    setActiveMenu(game);
  };

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <>
      {activeMenu === "typing" ? (
        <MemoryTyping onBack={() => setActiveMenu("dashboard")} />
      ) : activeMenu === "colorClash" ? (
        <ColorClash onBack={() => setActiveMenu("dashboard")} />
      ) : activeMenu === "reaction" ? (
        <F1Reaction onBack={() => setActiveMenu("dashboard")} />
      ) : activeMenu === "cpsKing" ? (
        <CpsTest onBack={() => setActiveMenu("dashboard")} />
      ) : (
        <div className="dashboard">
          <aside className="sidebar">
            <div className="logo">
              <h1>Clutch</h1>
            </div>

            <nav>
              <p
                className={activeMenu === "dashboard" ? "active" : ""}
                onClick={() => setActiveMenu("dashboard")}
              >
                <LayoutDashboard />
                DASHBOARD
              </p>

              <p
                className={activeMenu === "typing" ? "active" : ""}
                onClick={() => openGame("typing")}
              >
                <Keyboard />
                MEMORY TYPING
              </p>

              <p
                className={activeMenu === "colorClash" ? "active" : ""}
                onClick={() => openGame("colorClash")}
              >
                <Mouse />
                COLOR CLASH
              </p>

              <p
                className={activeMenu === "reaction" ? "active" : ""}
                onClick={() => openGame("reaction")}
              >
                <Timer />
                REACTION TIME
              </p>

              <p
                className={activeMenu === "leaderboard" ? "active" : ""}
                onClick={() => setActiveMenu("leaderboard")}
              >
                <Trophy />
                LEADERBOARDS
              </p>
            </nav>

            <div className="sidebar-bottom">
              <button
                type="button"
                className="sidebar-logout"
                onClick={handleLogout}
              >
                <LogOut size={20} aria-hidden="true" />
                Logout
              </button>
            </div>
          </aside>

          <main className="main-content">
            <div className="top-bar">
              <div className="search-box">
                <Search />
                <input
                  type="text"
                  placeholder="FIND COMPETITORS....."
                />
              </div>

              <div className="topbar-actions">
                <button
                  type="button"
                  className="theme-toggle"
                  onClick={toggleTheme}
                  title={
                    theme === "dark"
                      ? "Switch to light theme"
                      : "Switch to dark theme"
                  }
                  role="switch"
                  aria-label="Light theme"
                  aria-checked={theme === "light"}
                >
                  <span className="theme-toggle-thumb" aria-hidden="true">
                    {theme === "dark" ? <Moon size={15} /> : <Sun size={15} />}
                  </span>
                </button>

                <button type="button">
                  <Settings />
                </button>

                <button
                  className="profile"
                  type="button"
                  onClick={() => {
                    if (!isAuthenticated) {
                      navigate("/login");
                    }
                  }}
                >
                  <UserCircle />
                  <span>
                    {isAuthenticated
                      ? user?.stageName || "PLAYER"
                      : "LOGIN / SIGN UP"}
                  </span>
                </button>
              </div>
            </div>

            <div className="dashboard-cards">
              <WelcomeCard />
              <StatsCard />
            </div>

            <ActiveModules setActiveMenu={openGame} />
          </main>
        </div>
      )}
    </>
  );
}

export default Dashboard;
