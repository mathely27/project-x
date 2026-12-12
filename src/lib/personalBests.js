import { supabase } from "./supabaseClient";

export const bestScoresChanged = "clutch-best-scores-changed";

export async function savePersonalBest(playerId, game, score) {
  // Insert the first result. For an existing row, update only if this score beats it.
  const { error: insertError } = await supabase.from("clutch_bests").upsert(
    { player_id: playerId, game, best_score: score },
    { onConflict: "player_id,game", ignoreDuplicates: true }
  );
  if (insertError) return insertError;

  const { error } = await supabase.from("clutch_bests")
    .update({ best_score: score })
    .eq("player_id", playerId)
    .eq("game", game)
    .lt("best_score", score);

  if (!error) window.dispatchEvent(new Event(bestScoresChanged));
  return error;
}
