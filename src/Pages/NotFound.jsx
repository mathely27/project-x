import FuzzyText from "../Components/FuzzyText";
import "./NotFound.css";

export default function NotFound() {
  return (
    <main className="not-found" aria-label="404 — Page not found">
      <FuzzyText
        className="not-found-text"
        fontSize="clamp(5rem, 33vw, 18rem)"
        baseIntensity={0.2}
        hoverIntensity={0.5}
        intro
      >
        404
      </FuzzyText>
      <FuzzyText
        className="not-found-text"
        fontSize="clamp(1.875rem, 12vw, 6.75rem)"
        baseIntensity={0.2}
        hoverIntensity={0.5}
        intro
      >
        not found
      </FuzzyText>
    </main>
  );
}
