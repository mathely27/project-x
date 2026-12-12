import { useEffect, useRef } from "react";
import { Keyboard, Mouse, Timer } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

const games = [
  { id: "typingSpeed", name: "Typing Speed", description: "Choose a time limit or word count.", icon: Keyboard, snow: "full" },
  { id: "reaction", name: "F1 Reaction", description: "Test your reaction when lights go out.", icon: Timer },
  { id: "cpsKing", name: "CPS King", description: "Test how fast you can click.", icon: Mouse, keywords: "click speed cpm", snow: "thin" },
  { id: "colorClash", name: "Colour Clash", description: "Challenge your memory and focus.", icon: Keyboard, keywords: "color clash" },
  { id: "typing", name: "Memory Typing", description: "Test your typing speed and accuracy.", icon: Keyboard, snow: "patch" },
];

export default function ActiveModules({ setActiveMenu, query }) {
  const cardsRef = useRef(null);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const search = query.trim().toLowerCase();
  const matches = games.filter(({ name, keywords = "" }) => {
    const text = `${name.toLowerCase()} ${keywords}`;
    return search.split(/\s+/).every((word) => text.includes(word));
  });

  useEffect(() => {
    if (search || !("IntersectionObserver" in window)) return;
    const cards = cardsRef.current.querySelectorAll(".module-card");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (isIntersecting) {
          target.classList.remove("waiting-for-scroll");
          observer.unobserve(target);
        }
      });
    }, { threshold: 0.12 });

    cards.forEach((card) => {
      card.classList.add("waiting-for-scroll");
      observer.observe(card);
    });
    return () => {
      observer.disconnect();
      cards.forEach((card) => card.classList.remove("waiting-for-scroll"));
    };
  }, [search]);

  function launchGame(game) {
    if (!isAuthenticated) {
      navigate("/login");
    } else if (game === "colorClash") {
      navigate("/color-clash");
    } else {
      setActiveMenu(game);
    }
  }

  return (
    <section className="active-modules" id="active-modules">
      <h2>ACTIVE_MODULES</h2>
      <div className="module-list" ref={cardsRef}>
        {matches.map(({ id, name, description, icon: Icon, snow }) => (
          <div className="module-card" key={id}>
            {snow && <span className="snow-cap" data-snow-drift={snow} data-snow-surface aria-hidden="true" />}
            <Icon />
            <h3>{name.toUpperCase()}</h3>
            <p>{description}</p>
            <button onClick={() => launchGame(id)} aria-label={`Launch ${name}`}>LAUNCH</button>
          </div>
        ))}
        {matches.length === 0 && <p role="status">No games match “{query.trim()}”.</p>}
      </div>
    </section>
  );
}
