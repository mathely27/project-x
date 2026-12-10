import { useEffect, useRef } from "react";
import { Keyboard, Mouse, Timer } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

function ActiveModules({ setActiveMenu }) {
    const cardsRef = useRef(null);
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        if (!("IntersectionObserver" in window)) return;

        const cards = cardsRef.current.querySelectorAll(".module-card");
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.remove("waiting-for-scroll");
                    observer.unobserve(entry.target);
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
    }, []);

    const handleGameClick = (game) => {
        if (!isAuthenticated) {
            navigate("/login");
            return;
        }

        if (game === "colorClash") {
            navigate("/color-clash");
        } else if (game === "reaction") {
            setActiveMenu("reaction");
        } else {
            setActiveMenu(game);
        }
    };

    return (
        <div className="active-modules">
            <h2>ACTIVE_MODULES</h2>

            <div className="module-list" ref={cardsRef}>
                <div className="module-card">
                    <Timer />
                    <h3>F1 REACTION</h3>
                    <p>Test your reaction when lights go out.</p>
                    <button onClick={() => handleGameClick("reaction")}>
                        LAUNCH
                    </button>
                </div>
                <div className="module-card">
                    <Mouse />
                    <h3>CPS KING</h3>
                    <p>Test how fast you can click.</p>
                    <button onClick={() => handleGameClick("cpsKing")}>
                        LAUNCH
                    </button>
                </div>
                <div className="module-card">
                    <Keyboard />
                    <h3>COLOUR CLASH</h3>
                    <p>Challenge your memory and focus.</p>
                    <button onClick={() => handleGameClick("colorClash")}>
                        LAUNCH
                    </button>
                </div>
                <div className="module-card">
                    <Keyboard />
                    <h3>MEMORY TYPING</h3>
                    <p>Test your typing speed and accuracy.</p>
                    <button onClick={() => handleGameClick("typing")}>
                        LAUNCH
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ActiveModules;
