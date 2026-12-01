import { useEffect, useState, useRef } from "react";
import gsap from "gsap";

export default function Preloader({ onComplete }: { onComplete: () => void }) {
  const [isDismissed, setIsDismissed] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isDismissed) {
      onComplete();
      return;
    }

    if (!containerRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.to(containerRef.current, {
            yPercent: -100,
            duration: 0.75,
            ease: "power4.inOut",
            onComplete: () => {
              setIsDismissed(true);
              onComplete();
            },
          });
        },
      });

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

      gsap.set(".preloader-gleam-line", {
        xPercent: -150,
      });

      tl.to(
        ".preloader-glyph-star",
        {
          opacity: 1,
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          duration: 0.48,
          ease: "power3.out",
        },
        0.08
      );

      tl.to(
        ".preloader-glyph-dot",
        {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.42,
          ease: "back.out(2)",
        },
        0.24
      );

      tl.to(
        ".preloader-glyph-dash",
        {
          opacity: 1,
          x: 0,
          y: 0,
          rotation: 0,
          scaleX: 1,
          duration: 0.44,
          ease: "power3.out",
        },
        0.38
      );

      tl.to(
        ".preloader-orbital-stage",
        {
          opacity: 0,
          scale: 0.96,
          duration: 0.2,
          ease: "power2.in",
        },
        0.72
      ).to(
        ".preloader-unified-brandmark",
        {
          opacity: 1,
          scale: 1,
          duration: 0.3,
          ease: "back.out(1.8)",
        },
        0.78
      );

      tl.to(
        ".preloader-gleam-line",
        {
          xPercent: 200,
          duration: 0.5,
          ease: "power2.inOut",
        },
        0.88
      );

      tl.to({}, { duration: 0.32 });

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

    return () => ctx.revert();
  }, [isDismissed, onComplete]);

  if (isDismissed) return null;

  return (
    <div
      ref={containerRef}
      className="preloader-overlay"
      aria-label="Site loading preloader"
      role="status"
    >
      <div className="preloader-stage-center">
        <div className="preloader-orbital-stage" aria-hidden="true">
          <span className="preloader-flying-glyph preloader-glyph-star">*</span>
          <span className="preloader-flying-glyph preloader-glyph-dot">.</span>
          <span className="preloader-flying-glyph preloader-glyph-dash">-</span>
        </div>

        <div className="preloader-unified-brandmark">
          <span className="brandmark-char star">*</span>
          <span className="brandmark-char dot">.</span>
          <span className="brandmark-char dash">-</span>
          <div className="preloader-gleam-line" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
