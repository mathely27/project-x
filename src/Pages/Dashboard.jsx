
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import WinterMusic from "../Components/WinterMusic";
import WelcomeCard from "../Components/WelcomeCard";
import StatsCard from "../Components/StatsCard";
import ActiveModules from "../Components/ActiveModules";
import PlayerProfile from "../Components/PlayerProfile";
import "./DashboardMotion.css";

import TypingSpeed from "./TypingSpeed";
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
  Search,
  Moon,
  Sun,
  Settings,
  UserCircle,
  LogOut,
} from "lucide-react";

function Dashboard() {
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [gameQuery, setGameQuery] = useState("");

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
      {activeMenu === "typingSpeed" ? (
        <TypingSpeed onBack={() => setActiveMenu("dashboard")} />
      ) : activeMenu === "typing" ? (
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
              <h1><button type="button" onClick={() => setActiveMenu("dashboard")}>Clutch</button></h1>
            </div>

            <nav>
              <p
                className={activeMenu === "dashboard" ? "active" : ""}
                onClick={() => setActiveMenu("dashboard")}
              >
                <span className="snow-cap" data-snow-drift="full" data-snow-surface aria-hidden="true" />
                <LayoutDashboard />
                DASHBOARD
              </p>

              <p
                className={activeMenu === "typingSpeed" ? "active" : ""}
                onClick={() => openGame("typingSpeed")}
              >
                <span className="snow-cap" data-snow-drift="thin" data-snow-surface aria-hidden="true" />
                <Keyboard />
                TYPING SPEED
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
                <span className="snow-cap" data-snow-drift="patch" data-snow-surface aria-hidden="true" />
                <Timer />
                REACTION TIME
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
              <span className="snow-cap" data-snow-surface aria-hidden="true" />
              <div className="search-box game-search">
                <Search aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Find games"
                  aria-controls="active-modules"
                  placeholder="Find games"
                  value={gameQuery}
                  onChange={(event) => {
                    setGameQuery(event.target.value);
                    setActiveMenu("dashboard");
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setGameQuery("");
                  }}
                />
              </div>

              <div className="topbar-actions">
                <WinterMusic />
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
                      return;
                    }
                    setActiveMenu("profile");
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

            {activeMenu === "profile" && user ? (
              <PlayerProfile key={user.id} userId={user.id} username={user.stageName} />
            ) : (
              <>
                <div className="dashboard-cards">
                  <WelcomeCard />
                  <StatsCard key={user?.id ?? "guest"} playerId={user?.id} />
                </div>
                <ActiveModules setActiveMenu={openGame} query={gameQuery} />
              </>
            )}
          </main>
        </div>
      )}
    </>
  );
}

export default Dashboard;
