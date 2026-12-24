import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import gsap from "gsap";
import BatSVG from "./components/BatSVG";
import "./preloader.css";

/* --------------------------------------------------------------------------
 * Named Timing & Color Constants (Edit here to tune pacing or palette)
 * Phase 1 (0.00-1.15s): Horizontal bat flight loading pass
 * Phase 2 (1.05-2.30s): Classic orbital *.- reveal & snap
 * Phase 3 (2.30-3.00s): Smooth upward curtain exit
 * -------------------------------------------------------------------------- */
const PRELOADER_TIMINGS = {
  BAT_PASS_START: 0.05,
  BAT_PASS_DURATION: 1.05,
  BAT_TRACK_FADE_OUT: 0.98,
  ORBITAL_START: 1.08,
  STAR_DURATION: 0.46,
  DOT_OFFSET: 0.16,
  DOT_DURATION: 0.4,
  DASH_OFFSET: 0.3,
  DASH_DURATION: 0.42,
  SNAP_START: 1.72,
  SNAP_DURATION: 0.28,
  HOLD_DURATION: 0.32,
  EXIT_DURATION: 0.7,
  REDUCED_MOTION_FADE_IN: 0.28,
  REDUCED_MOTION_HOLD: 0.26,
  REDUCED_MOTION_FADE_OUT: 0.28,
  HARD_MAX_DURATION_MS: 3800,
} as const;

const PRELOADER_COLORS = {
  bg: "#0a0908",
  signalYellow: "#FFD60A",
  batFill: "#1a1714",
  logoAccent: "#c8935a",
  logoDot: "#f4efe9",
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
  const trackRef = useRef<HTMLDivElement>(null);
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
        gsap.set(".bat-loader-track-stage", { opacity: 0 });
        gsap.set(".preloader-orbital-stage", { opacity: 0 });
        gsap.set(".preloader-unified-brandmark", { opacity: 0, scale: 0.98 });

        const reducedTl = gsap.timeline({ onComplete: completeOnce });
        reducedTl
          .to(".preloader-unified-brandmark", {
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

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.to(containerRef.current, {
            yPercent: -100,
            duration: PRELOADER_TIMINGS.EXIT_DURATION,
            ease: "power4.inOut",
            onComplete: completeOnce,
          });
        },
      });

      // Initial states: small bat ready at left end of horizontal track; *.- glyphs hidden
      gsap.set(".bat-loader-track-stage", { opacity: 1 });
      gsap.set(".bat-horizontal-actor", { x: 0, opacity: 0, scale: 0.92 });
      gsap.set(".bat-loader-line-fill", { scaleX: 0 });

      gsap.set(".preloader-glyph-star", {
        opacity: 0,
        x: -90,
        y: -70,
        rotation: -280,
        scale: 0.4,
      });
      gsap.set(".preloader-glyph-dot", {
        opacity: 0,
        x: 0,
        y: 80,
        scale: 0.2,
      });
      gsap.set(".preloader-glyph-dash", {
        opacity: 0,
        x: 90,
        y: -50,
        rotation: 45,
        scaleX: 0.2,
      });
      gsap.set(".preloader-unified-brandmark", {
        opacity: 0,
        scale: 0.94,
      });

      // Phase 1: Small bat flies horizontally across the loading bar (left -> right)
      tl.to(
        ".bat-horizontal-actor",
        {
          opacity: 1,
          scale: 1,
          duration: 0.18,
          ease: "power2.out",
        },
        PRELOADER_TIMINGS.BAT_PASS_START
      )
        .to(
          ".bat-horizontal-actor",
          {
            x: () => Math.max(120, (trackRef.current?.clientWidth ?? 280) - (batRef.current?.clientWidth ?? 54)),
            duration: PRELOADER_TIMINGS.BAT_PASS_DURATION,
            ease: "power2.inOut",
          },
          PRELOADER_TIMINGS.BAT_PASS_START
        )
        .to(
          ".bat-loader-line-fill",
          {
            scaleX: 1,
            duration: PRELOADER_TIMINGS.BAT_PASS_DURATION,
            ease: "power2.inOut",
          },
          PRELOADER_TIMINGS.BAT_PASS_START
        )
        .to(
          ".bat-loader-track-stage",
          {
            opacity: 0,
            y: -10,
            duration: 0.24,
            ease: "power2.in",
          },
          PRELOADER_TIMINGS.BAT_TRACK_FADE_OUT
        );

      // Phase 2: Classic orbital *.- reveal & magnetic snap
      tl.to(
        ".preloader-glyph-star",
        {
          opacity: 1,
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          duration: PRELOADER_TIMINGS.STAR_DURATION,
          ease: "power3.out",
        },
        PRELOADER_TIMINGS.ORBITAL_START
      )
        .to(
          ".preloader-glyph-dot",
          {
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            duration: PRELOADER_TIMINGS.DOT_DURATION,
            ease: "back.out(2)",
          },
          PRELOADER_TIMINGS.ORBITAL_START + PRELOADER_TIMINGS.DOT_OFFSET
        )
        .to(
          ".preloader-glyph-dash",
          {
            opacity: 1,
            x: 0,
            y: 0,
            rotation: 0,
            scaleX: 1,
            duration: PRELOADER_TIMINGS.DASH_DURATION,
            ease: "power3.out",
          },
          PRELOADER_TIMINGS.ORBITAL_START + PRELOADER_TIMINGS.DASH_OFFSET
        );

      tl.to(
        ".preloader-orbital-stage",
        {
          opacity: 0,
          scale: 0.96,
          duration: 0.2,
          ease: "power2.in",
        },
        PRELOADER_TIMINGS.SNAP_START
      ).to(
        ".preloader-unified-brandmark",
        {
          opacity: 1,
          scale: 1,
          duration: PRELOADER_TIMINGS.SNAP_DURATION,
          ease: "back.out(1.8)",
        },
        PRELOADER_TIMINGS.SNAP_START + 0.06
      );

      tl.to({}, { duration: PRELOADER_TIMINGS.HOLD_DURATION });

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

  return (
    <div
      ref={containerRef}
      className="preloader-overlay"
      style={{ backgroundColor: PRELOADER_COLORS.bg } as CSSProperties}
      role="status"
      aria-label="Loading"
    >
      <div className="preloader-stage-center">
        {/* Phase 1: Small bat flying horizontally as preloader loading */}
        <div className="bat-loader-track-stage" aria-hidden="true">
          <div ref={trackRef} className="bat-horizontal-flight">
            <div ref={batRef} className="bat-horizontal-actor">
              <BatSVG
                size="100%"
                flapSpeed={0.34}
                rimLight={0.8}
                fillColor={PRELOADER_COLORS.batFill}
                rimColor={PRELOADER_COLORS.signalYellow}
              />
            </div>
          </div>
          <div className="bat-loader-line-track">
            <div className="bat-loader-line-fill" />
          </div>
        </div>

        {/* Phase 2: Classic orbital *.- reveal */}
        <div className="preloader-orbital-stage" aria-hidden="true">
          <span className="preloader-flying-glyph preloader-glyph-star">*</span>
          <span className="preloader-flying-glyph preloader-glyph-dot">.</span>
          <span className="preloader-flying-glyph preloader-glyph-dash">-</span>
        </div>

        <div className="preloader-unified-brandmark">
          <span className="brandmark-char star">*</span>
          <span className="brandmark-char dot">.</span>
          <span className="brandmark-char dash">-</span>
        </div>
      </div>
    </div>
  );
}
