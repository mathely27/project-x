import { useEffect, useRef, useState } from "react";
import { Music2, VolumeX } from "lucide-react";
import winterLoop from "../assets/winter-loop.wav";

export default function WinterMusic() {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const track = audio.current;
    return () => track?.pause();
  }, []);

  async function toggleMusic() {
    const track = audio.current;
    setFailed(false);
    if (!track.paused) {
      track.pause();
      return;
    }
    track.volume = 0.45;
    try {
      await track.play();
    } catch (error) {
      if (error.name !== "AbortError") setFailed(true);
    }
  }

  return (
    <>
      <audio
        ref={audio}
        src={winterLoop}
        loop
        preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => { setPlaying(false); setFailed(true); }}
      />
      <button
        type="button"
        className="winter-music-toggle"
        aria-label="Winter music"
        aria-pressed={playing}
        title={failed ? "Could not play winter music. Try again." : playing ? "Pause winter music" : "Play winter music"}
        onClick={toggleMusic}
      >
        {playing ? <Music2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
      </button>
      {failed && <span className="winter-music-error" role="status">Could not play winter music.</span>}
    </>
  );
}
