import { useEffect, useRef } from "react";
import "./Snowfall.css";

const colors = ["#bddcff", "#e3efff", "#ffffff"];

function drawFlake(context, flake) {
  const x = Math.round(flake.x);
  const y = Math.round(flake.y);
  if (flake.layer !== 2) {
    context.fillRect(x, y, flake.size, flake.size);
    return;
  }

  const spacing = flake.size;
  context.fillRect(x - spacing * 2, y, spacing * 5, spacing);
  context.fillRect(x, y - spacing * 2, spacing, spacing * 5);
  for (const dx of [-1, 1]) {
    for (const dy of [-1, 1]) {
      context.fillRect(x + dx * spacing, y + dy * spacing, spacing, spacing);
    }
  }
}

function makeFlake(width, height, scattered = false) {
  const layer = Math.floor(Math.random() * colors.length);
  return {
    x: Math.random() * width,
    y: scattered ? Math.random() * height : -Math.random() * 45 - 5,
    size: layer === 2 ? 2 : layer + 1,
    velocity: 11 + layer * 8 + Math.random() * 12,
    phase: Math.random() * Math.PI * 2,
    layer: layer === 2 && Math.random() < 0.62 ? 1 : layer,
    canSettle: Math.random() < 0.45,
  };
}

export default function Snowfall() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let flakes = [];
    let surfaces = [];
    let settled = [];
    let animation = 0;
    let previousTime = 0;
    let measuredAt = -Infinity;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * scale);
      canvas.height = Math.floor(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      const count = Math.min(125, Math.max(36, Math.round(width * height / 11500)));
      flakes = Array.from({ length: count }, () => makeFlake(width, height, true));
      measuredAt = -Infinity;
    }

    function draw(time) {
      const seconds = Math.min(0.05, (time - (previousTime || time)) / 1000);
      previousTime = time;
      if (time - measuredAt > 70) {
        surfaces = Array.from(document.querySelectorAll("[data-snow-surface]"), (element) => ({
          element,
          rect: element.getBoundingClientRect(),
        })).filter(({ rect }) => rect.width && rect.top >= -5 && rect.top <= height);
        settled = settled.filter(({ element, until }) => element.isConnected && until > time);
        measuredAt = time;
      }

      context.clearRect(0, 0, width, height);
      for (const { element, rect } of surfaces) {
        for (const speck of settled) {
          if (speck.element !== element) continue;
          context.fillStyle = colors[speck.layer];
          context.globalAlpha = Math.min(1, (speck.until - time) / 1000);
          context.fillRect(Math.round(rect.left + speck.offset * rect.width), Math.round(rect.top - speck.size), speck.size, speck.size);
        }
      }

      flakes = flakes.map((flake) => {
        const lastY = flake.y;
        flake.velocity = Math.min(75, flake.velocity + seconds * 3);
        flake.x = (flake.x + width + (5 + Math.sin(time * 0.0015 + flake.phase) * 15) * seconds) % width;
        flake.y += flake.velocity * seconds;
        const hit = flake.canSettle && surfaces.find(({ rect }) =>
          flake.x >= rect.left && flake.x <= rect.right &&
          lastY + flake.size <= rect.top && flake.y + flake.size >= rect.top
        );

        if (hit) {
          settled.push({
            element: hit.element,
            offset: (flake.x - hit.rect.left) / hit.rect.width,
            size: flake.size,
            layer: flake.layer,
            until: time + 6000 + Math.random() * 5000,
          });
          return makeFlake(width, height);
        }

        if (flake.y > height) return makeFlake(width, height);
        context.globalAlpha = 0.35 + flake.layer * 0.19;
        context.fillStyle = colors[flake.layer];
        drawFlake(context, flake);
        return flake;
      });
      context.globalAlpha = 1;
      animation = requestAnimationFrame(draw);
    }

    function syncMotion() {
      cancelAnimationFrame(animation);
      previousTime = 0;
      if (reducedMotion.matches) {
        context.clearRect(0, 0, width, height);
      } else {
        animation = requestAnimationFrame(draw);
      }
    }

    resize();
    syncMotion();
    window.addEventListener("resize", resize);
    reducedMotion.addEventListener("change", syncMotion);
    return () => {
      cancelAnimationFrame(animation);
      window.removeEventListener("resize", resize);
      reducedMotion.removeEventListener("change", syncMotion);
    };
  }, []);

  return <canvas ref={canvasRef} className="site-snowfall" aria-hidden="true" />;
}
