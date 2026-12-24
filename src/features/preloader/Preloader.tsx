import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import gsap from "gsap";
import BatSVG from "./components/BatSVG";
import BatSignal from "./components/BatSignal";
import { sampleBatOrbitPath } from "./utils/flightPath";
import "./preloader.css";

/* --------------------------------------------------------------------------
 * Named Timing & Color Constants (Edit here to tune pacing or palette)
 * Total duration: 2.9s
 * -------------------------------------------------------------------------- */
const PRELOADER_TIMINGS = {
  FOG_START: 0,
  HALO_FADE_IN: 0.25,
  BAT_FLIGHT_START: 0.15,
  BAT_FLIGHT_DURATION: 1.95, // Smooth orbital loop around center -> sweep across center
  LOGO_REVEAL_START: 1.48, // Unveils cleanly right as bat passes center
  LOGO_REVEAL_DURATION: 0.52,
  LOGO_PULSE_START: 1.95, // Single warm accent glow pulse
  HOLD_BEFORE_EXIT: 0.45,
  EXIT_START: 2.52,
  EXIT_DURATION: 0.38, // 2.52s -> 2.90s
  REDUCED_MOTION_FADE_IN: 0.28,
  REDUCED_MOTION_HOLD: 0.26,
  REDUCED_MOTION_FADE_OUT: 0.28, // 0.82s total (< 1s)
  HARD_MAX_DURATION_MS: 3600,
} as const;

const PRELOADER_COLORS = {
  bgStart: "#05060A",
  bgEnd: "#0B0D14",
  signalYellow: "#FFD60A",
  batFill: "#080A10",
  logoAccent: "#c8935a",
  logoDot: "#f4efe9",
  logoGlow: "rgba(200, 147, 90, 0.5)",
} as const;

const SESSION_STORAGE_KEY = "aster_preloader_seen";

function readSessionFlag(): boolean {
  try {
    return typeof window !== "undefined" && window.sessionStorage.getItem(SESSION_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function writeSessionFlag() {
  try {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, "1");
    }
  } catch {
    // Ignore storage access restrictions
  }
}

export default function Preloader({ onComplete }: { onComplete: () => void }) {
  const [isDismissed, setIsDismissed] = useState<boolean>(() => readSessionFlag());
  const containerRef = useRef<HTMLDivElement>(null);
  const batRef = useRef<HTMLDivElement>(null);
  const finishedRef = useRef(false);

  const completeOnce = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    writeSessionFlag();
    setIsDismissed(true);
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    if (isDismissed) {
      onComplete();
      return;
    }

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const maxWaitTimeout = window.setTimeout(
      completeOnce,
      prefersReducedMotion ? 1000 : PRELOADER_TIMINGS.HARD_MAX_DURATION_MS
    );

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(".preloader-logo-stage", { opacity: 0, scale: 0.98 });
        gsap.set(".preloader-logo-glow-aura", { opacity: 0 });

        const reducedTl = gsap.timeline({ onComplete: completeOnce });
        reducedTl
          .to(".preloader-logo-stage", {
            opacity: 1,
            scale: 1,
            duration: PRELOADER_TIMINGS.REDUCED_MOTION_FADE_IN,
            ease: "power2.out",
          })
          .to({}, { duration: PRELOADER_TIMINGS.REDUCED_MOTION_HOLD })
          .to(containerRef.current, {
            opacity: 0,
            duration: PRELOADER_TIMINGS.REDUCED_MOTION_FADE_OUT,
            ease: "power2.in",
          });
        return;
      }

      const tl = gsap.timeline({ onComplete: completeOnce });

      gsap.set(".bat-signal-halo", { opacity: 0, scale: 0.85 });
      gsap.set(".preloader-logo-stage", { opacity: 0, scale: 0.9 });
      gsap.set(".preloader-logo-glow-aura", { opacity: 0, scale: 0.8 });

      // Gentle mist drift + Bat-Signal ambient glow
      tl.to(".bat-fog-1", { x: "6vw", y: "-2vh", duration: 2.8, ease: "sine.inOut" }, PRELOADER_TIMINGS.FOG_START)
        .to(".bat-fog-2", { x: "-6vw", y: "-3vh", duration: 2.8, ease: "sine.inOut" }, PRELOADER_TIMINGS.FOG_START)
        .to(
          ".bat-signal-halo",
          { opacity: 1, scale: 1, duration: 0.7, ease: "power2.out" },
          PRELOADER_TIMINGS.HALO_FADE_IN
        );

      // Smooth bat flying around center and sweeping across center to reveal *.-
      const flight = { t: 0 };
      tl.to(
        flight,
        {
          t: 1,
          duration: PRELOADER_TIMINGS.BAT_FLIGHT_DURATION,
          ease: "power1.inOut",
          onUpdate: () => {
            if (!batRef.current) return;
            const pt = sampleBatOrbitPath(flight.t);
            const edgeFade = Math.min(1, flight.t * 6, (1 - flight.t) * 6);
            const rimGlow = Math.max(0.25, Math.min(0.95, Math.sin(flight.t * Math.PI) * 1.1));

            batRef.current.style.opacity = String(edgeFade);
            batRef.current.style.transform = `translate3d(${pt.x}vw, ${pt.y}vh, 0) scale(${pt.scale}) rotate(${pt.rotation}deg)`;
            batRef.current.style.setProperty("--rim-opacity", rimGlow.toFixed(2));
          },
        },
        PRELOADER_TIMINGS.BAT_FLIGHT_START
      );

      // Reveal *.- logo smoothly as bat sweeps past center
      tl.to(
        ".preloader-logo-stage",
        {
          opacity: 1,
          scale: 1,
          duration: PRELOADER_TIMINGS.LOGO_REVEAL_DURATION,
          ease: "power3.out",
        },
        PRELOADER_TIMINGS.LOGO_REVEAL_START
      )
        .to(
          ".preloader-logo-glow-aura",
          {
            opacity: 0.85,
            scale: 1.12,
            duration: 0.25,
            ease: "power2.out",
          },
          PRELOADER_TIMINGS.LOGO_PULSE_START
        )
        .to(
          ".preloader-logo-glow-aura",
          {
            opacity: 0.2,
            scale: 1,
            duration: 0.35,
            ease: "power2.inOut",
          },
          PRELOADER_TIMINGS.LOGO_PULSE_START + 0.25
        )
        .to(
          ".bat-signal-halo",
          {
            opacity: 0,
            duration: 0.45,
            ease: "power2.inOut",
          },
          PRELOADER_TIMINGS.LOGO_PULSE_START + 0.15
        );

      // Exit cleanly with slight logo scale
      tl.to(
        ".preloader-logo-stage",
        {
          opacity: 0,
          scale: 1.05,
          duration: PRELOADER_TIMINGS.EXIT_DURATION,
          ease: "power2.in",
        },
        PRELOADER_TIMINGS.EXIT_START
      ).to(
        containerRef.current,
        {
          opacity: 0,
          duration: PRELOADER_TIMINGS.EXIT_DURATION,
          ease: "power2.inOut",
        },
        PRELOADER_TIMINGS.EXIT_START
      );

      const handleSkip = () => {
        tl.progress(1);
      };

      window.addEventListener("keydown", handleSkip, { once: true });
      window.addEventListener("click", handleSkip, { once: true });

      return () => {
        window.removeEventListener("keydown", handleSkip);
        window.removeEventListener("click", handleSkip);
      };
    }, containerRef);

    return () => {
      window.clearTimeout(maxWaitTimeout);
      ctx.revert();
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isDismissed, onComplete, completeOnce]);

  if (isDismissed) return null;

  const overlayVars = {
    "--preloader-bg-start": PRELOADER_COLORS.bgStart,
    "--preloader-bg-end": PRELOADER_COLORS.bgEnd,
  } as CSSProperties;

  return (
    <div
      ref={containerRef}
      className="preloader-overlay"
      style={overlayVars}
      role="status"
      aria-label="Loading"
    >
      <div className="preloader-overlay-content">
        <BatSignal />

        <div className="bat-flight-layer" aria-hidden="true">
          <div ref={batRef} className="bat-actor">
            <BatSVG
              size="100%"
              flapSpeed={0.42}
              rimLight={0.6}
              fillColor={PRELOADER_COLORS.batFill}
              rimColor={PRELOADER_COLORS.signalYellow}
            />
          </div>
        </div>

        {/* Preserved *.- Brandmark */}
        <div className="preloader-logo-stage">
          <div
            className="preloader-logo-glow-aura"
            style={{
              background: `radial-gradient(circle, ${PRELOADER_COLORS.logoGlow} 0%, transparent 72%)`,
            }}
            aria-hidden="true"
          />
          <div className="preloader-logo-brandmark">
            <span className="brandmark-char" style={{ color: PRELOADER_COLORS.logoAccent }}>*</span>
            <span className="brandmark-char" style={{ color: PRELOADER_COLORS.logoDot }}>.</span>
            <span className="brandmark-char" style={{ color: PRELOADER_COLORS.logoAccent }}>-</span>
          </div>
        </div>
      </div>
    </div>
  );
}
