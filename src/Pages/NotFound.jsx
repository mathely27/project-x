import { Link } from "react-router-dom";
import FuzzyText from "../Components/FuzzyText";
import "./NotFound.css";

export default function NotFound() {
  return (
    <main className="not-found">
      <FuzzyText
        className="not-found-code"
        fontSize="clamp(4rem, 25vw, 12rem)"
        baseIntensity={0.2}
        hoverIntensity={0.5}
        intro
      >
        404
      </FuzzyText>
      <h1>Page not found</h1>
      <Link className="not-found-home" to="/">Back to home</Link>
    </main>
  );
}
