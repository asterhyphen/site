import { useEffect, useState, useRef } from "react";
import gsap from "gsap";

export default function Preloader({ onComplete }: { onComplete: () => void }) {
  const [isDismissed, setIsDismissed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onComplete();
      setIsDismissed(true);
      return;
    }

    if (!containerRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.to(containerRef.current, {
            yPercent: -100,
            duration: 0.7,
            ease: "power3.inOut",
            onComplete: () => {
              setIsDismissed(true);
              onComplete();
            },
          });
        },
      });

      // Initial state
      gsap.set(".symbol-glyph", { opacity: 0, scale: 0.6, y: 10 });
      gsap.set(".complete-brandmark", { opacity: 0, scale: 0.95 });

      // Staggered emergence of * . -
      tl.to(".star-glyph", {
        opacity: 1,
        scale: 1,
        y: 0,
        rotation: 180,
        duration: 0.35,
        ease: "power2.out",
      })
        .to(
          ".dot-glyph",
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.3,
            ease: "power2.out",
          },
          "-=0.15"
        )
        .to(
          ".dash-glyph",
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.3,
            ease: "power2.out",
          },
          "-=0.15"
        );

      // Snap cleanly into the full crisp brandmark
      tl.to(".symbol-orbit-container", {
        opacity: 0,
        duration: 0.2,
        ease: "power2.in",
      })
        .to(
          ".complete-brandmark",
          {
            opacity: 1,
            scale: 1,
            duration: 0.35,
            ease: "power2.out",
          },
          "-=0.1"
        )
        // Brief deliberate pause to read *.-
        .to(".complete-brandmark", {
          duration: 0.35,
        });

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
  }, [onComplete]);

  if (isDismissed) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="preloader-overlay"
    >
      <div className="preloader-symbol-stage">
        <div className="symbol-orbit-container">
          <span className="symbol-glyph star-glyph">*</span>
          <span className="symbol-glyph dot-glyph">.</span>
          <span className="symbol-glyph dash-glyph">-</span>
        </div>

        <div className="complete-brandmark">
          *.-
        </div>
      </div>
    </div>
  );
}
