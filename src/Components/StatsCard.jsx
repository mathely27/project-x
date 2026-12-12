import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import { bestScoresChanged } from "../lib/personalBests";

export default function StatsCard({ playerId }) {
  const [scores, setScores] = useState({});
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!playerId) return;

    let controller;
    async function loadScores() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      const { data, error } = await supabase.from("clutch_bests")
        .select("game, best_score")
        .eq("player_id", playerId)
        .abortSignal(signal);

      if (signal.aborted) return;
      setError(Boolean(error));
      if (data) setScores(Object.fromEntries(data.map(({ game, best_score }) => [game, best_score])));
    }

    void loadScores();
    window.addEventListener(bestScoresChanged, loadScores);
    return () => {
      controller?.abort();
      window.removeEventListener(bestScoresChanged, loadScores);
    };
  }, [playerId]);

  return (
    <div className="stats-card">
      <span className="snow-cap" data-snow-surface aria-hidden="true" />
      <div className="stats-title">
        <BarChart3 />
        <h3>YOUR STATS</h3>
      </div>
      <div className="stats-list">
        <div className="stats-item">
          <div className="stats-info">
            <span>BEST TYPING SPEED</span>
            <strong style={{ color: "#ff8c00" }}>{scores.typing ?? "—"} WPM</strong>
          </div>
        </div>
        <div className="stats-item">
          <div className="stats-info">
            <span>BEST CLICK SPEED</span>
            <strong style={{ color: "#f8441c" }}>{scores.cps ?? "—"} CPS</strong>
          </div>
        </div>
      </div>
      {error && <p role="status">Could not load personal bests.</p>}
    </div>
  );
}
