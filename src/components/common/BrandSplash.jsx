import React, { useCallback, useEffect, useState } from "react";
import { useTheme } from "../../theme/ThemeContext";
import "./BrandSplash.css";

const SPLASH_STORAGE_KEY = "sweety_splash_seen";
const SPLASH_TOTAL_MS = 3450;
const SPLASH_EXIT_START_MS = 2850;
const REDUCED_EXIT_START_MS = 650;
const REDUCED_TOTAL_MS = 1000;

function shouldShowSplash() {
  if (typeof window === "undefined") return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("splash") === "1") return true;
    return sessionStorage.getItem(SPLASH_STORAGE_KEY) !== "1";
  } catch {
    return true;
  }
}

function markSplashSeen() {
  try {
    sessionStorage.setItem(SPLASH_STORAGE_KEY, "1");
  } catch {
    // Ignore storage errors
  }
}

const BrandSplash = ({ onComplete }) => {
  const { isDark } = useTheme();
  const [visible, setVisible] = useState(() => shouldShowSplash());
  const [exiting, setExiting] = useState(false);

  const dismiss = useCallback(() => {
    setExiting(true);
    markSplashSeen();
    setTimeout(() => {
      setVisible(false);
      if (typeof onComplete === "function") onComplete();
    }, 520);
  }, [onComplete]);

  useEffect(() => {
    if (!visible) return undefined;

    const prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const exitDelay = prefersReduced ? REDUCED_EXIT_START_MS : SPLASH_EXIT_START_MS;
    const endDelay = prefersReduced ? REDUCED_TOTAL_MS : SPLASH_TOTAL_MS;

    const exitTimer = setTimeout(() => {
      setExiting(true);
      markSplashSeen();
    }, exitDelay);

    const endTimer = setTimeout(() => {
      setVisible(false);
      if (typeof onComplete === "function") onComplete();
    }, endDelay);

    const handleKeyDown = (event) => {
      if (
        event.key === "Escape" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        dismiss();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(endTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [visible, dismiss, onComplete]);

  if (!visible) return null;

  const topCapFill = isDark
    ? "var(--color-text-secondary)"
    : "var(--color-text-primary)";
  const midFill = isDark
    ? "var(--color-border)"
    : "var(--color-text-secondary)";
  const channelFill = "var(--color-background)";
  const limeFill = "var(--color-primary)";
  const lineStroke = "var(--color-text-primary)";
  const wordmarkLetters = ["S", "w", "e", "e", "t", "y"];

  return (
    <div
      className={`bsplash ${exiting ? "bsplash-exit" : ""}`.trim()}
      role="presentation"
      aria-label="Sweety brand intro"
      onClick={dismiss}
    >
      {/* Ambient sweeping kinetic background arcs */}
      <div className="bsplash-stage">
        <svg
          className="bsplash-orbit-svg"
          viewBox="0 0 420 420"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Outer delicate guide ring tracing in */}
          <circle
            className="bsplash-ring-outer"
            cx="210"
            cy="210"
            r="168"
            stroke="var(--color-border)"
            strokeWidth="1.2"
            strokeDasharray="1056"
          />

          {/* Secondary electric lime arc sweep */}
          <circle
            className="bsplash-ring-accent"
            cx="210"
            cy="210"
            r="138"
            stroke="var(--color-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="868"
          />

          {/* Expanding shockwave pulse upon logo lock-in */}
          <circle
            className="bsplash-shockwave"
            cx="210"
            cy="210"
            r="72"
            stroke="var(--color-primary)"
            strokeWidth="3"
          />

          {/* Subtle flowing orbital micro-particles converging toward center */}
          <circle className="bsplash-spark bs-sp-1" cx="72" cy="112" r="4" fill="var(--color-primary)" />
          <circle className="bsplash-spark bs-sp-2" cx="348" cy="128" r="3.5" fill="var(--color-primary)" />
          <circle className="bsplash-spark bs-sp-3" cx="96" cy="318" r="3.2" fill="var(--color-text-secondary)" />
          <circle className="bsplash-spark bs-sp-4" cx="332" cy="304" r="4.2" fill="var(--color-primary)" />
          <circle className="bsplash-spark bs-sp-5" cx="210" cy="48" r="3" fill="var(--color-text-secondary)" />
        </svg>

        {/* Hero Logo Assembly — exact original Sweety droplet silhouette */}
        <div className="bsplash-logo-hero">
          <svg
            className="bsplash-mark-svg"
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <clipPath id="bsplash-drop-clip">
                <path d="M100 18 C100 18, 162 84, 162 128 A62 62 0 1 1 38 128 C38 84, 100 18, 100 18 Z" />
              </clipPath>
            </defs>

            {/* Animated vector outline tracing the droplet silhouette */}
            <path
              className="bsplash-drop-outline"
              d="M100 18 C100 18, 162 84, 162 128 A62 62 0 1 1 38 128 C38 84, 100 18, 100 18 Z"
              stroke="var(--color-primary)"
              strokeWidth="4"
              strokeLinejoin="round"
              strokeDasharray="480"
            />

            {/* Clipped 3-ribbon logo reveal */}
            <g className="bsplash-drop-fill" clipPath="url(#bsplash-drop-clip)">
              <rect x="0" y="0" width="200" height="200" fill={channelFill} />

              {/* Upper charcoal/slate cap gliding diagonally down */}
              <path
                className="bsplash-ribbon-top"
                d="M0 0 H200 V24
                   C166 50, 150 68, 134 72
                   C96 108, 50 100, 16 148
                   L0 148 Z"
                fill={topCapFill}
              />

              {/* Cool grey sweeping lower ribbon gliding from lower-left */}
              <path
                className="bsplash-ribbon-mid"
                d="M28 178
                   C46 132, 86 132, 128 112
                   C156 98, 174 74, 186 48
                   L186 200 L28 200 Z"
                fill={midFill}
              />

              {/* Electric lime right-hand sweeping curve locking in */}
              <path
                className="bsplash-ribbon-lime"
                d="M164 56
                   C164 114, 134 164, 76 196
                   L186 196 L186 56 Z"
                fill={limeFill}
              />

              {/* Rising diagonal glucose trend line drawing node-to-node */}
              <path
                className="bsplash-trend-line"
                d="M64 134 L88 112 L112 122 L138 86"
                fill="none"
                stroke={lineStroke}
                strokeWidth="7.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="120"
              />
            </g>

            {/* 4 daily reading circular nodes snapping into exact coordinates & popping */}
            <g className="bsplash-nodes">
              <circle
                className="bsplash-node bs-n1"
                cx="64"
                cy="134"
                r="8.8"
                fill={limeFill}
                stroke={lineStroke}
                strokeWidth="4.2"
              />
              <circle
                className="bsplash-node bs-n2"
                cx="88"
                cy="112"
                r="8.8"
                fill={limeFill}
                stroke={lineStroke}
                strokeWidth="4.2"
              />
              <circle
                className="bsplash-node bs-n3"
                cx="112"
                cy="122"
                r="8.8"
                fill={limeFill}
                stroke={lineStroke}
                strokeWidth="4.2"
              />
              <circle
                className="bsplash-node bs-n4"
                cx="138"
                cy="86"
                r="8.8"
                fill={limeFill}
                stroke={lineStroke}
                strokeWidth="4.2"
              />
            </g>
          </svg>
        </div>

        {/* Masked Wordmark & Subtitle Reveal */}
        <div className="bsplash-wordmark">
          <div className="bsplash-title-mask">
            <span className="bsplash-title">
              {wordmarkLetters.map((char, idx) => (
                <span
                  key={`${char}-${idx}`}
                  className="bsplash-letter"
                  style={{ "--letter-delay": `${1.88 + idx * 0.055}s` }}
                >
                  {char}
                </span>
              ))}
            </span>
          </div>

          <div className="bsplash-subtitle">BLOOD GLUCOSE TRACKER</div>
        </div>
      </div>
    </div>
  );
};

export default BrandSplash;
