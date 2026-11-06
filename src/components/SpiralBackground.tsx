import { useEffect, useRef } from "react";

/**
 * SpiralBackground
 * A high-precision kinetic logarithmic spiral canvas that gently rotates and unspools
 * in response to page scroll. Adheres to quiet luxury design: low contrast, delicate lines,
 * warm copper/amber tones, and zero text or clutter.
 */
export default function SpiralBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animId: number;
    let width = 0;
    let height = 0;
    let targetScroll = window.scrollY;
    let currentScroll = window.scrollY;
    let isHidden = false;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Handle HiDPI scaling
    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    };

    const handleScroll = () => {
      targetScroll = window.scrollY;
    };

    const handleVisibility = () => {
      isHidden = document.hidden;
    };

    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    handleResize();

    let time = 0;

    const render = () => {
      if (!isHidden) {
        // Smooth scroll damping
        currentScroll += (targetScroll - currentScroll) * 0.065;
        time += 0.008;

        ctx.clearRect(0, 0, width, height);

        // Center spiral slightly toward right-center for visual balance with editorial hero
        const cx = width > 900 ? width * 0.62 : width * 0.5;
        const cy = height * 0.48;

        const maxRadius = Math.max(width, height) * 0.75;
        const scrollFactor = prefersReducedMotion ? 0 : currentScroll * 0.0016;
        const baseRotation = prefersReducedMotion ? 0 : time * 0.05 + scrollFactor;

        // Draw 3 interwoven logarithmic spiral arms
        const arms = 3;
        const pointsPerArm = 85;

        for (let a = 0; a < arms; a++) {
          const armOffset = (a * (Math.PI * 2)) / arms;

          ctx.beginPath();
          let hasMoved = false;

          for (let i = 0; i < pointsPerArm; i++) {
            const t = i / pointsPerArm;
            // Logarithmic spiral progression
            const theta = armOffset + baseRotation + t * 4.2;
            const r = 24 + Math.pow(t, 1.7) * maxRadius;

            const x = cx + Math.cos(theta) * r;
            const y = cy + Math.sin(theta) * r;

            // Fade alpha from center out to perimeter
            const alpha = Math.sin(t * Math.PI) * 0.22;

            if (!hasMoved) {
              ctx.moveTo(x, y);
              hasMoved = true;
            } else {
              ctx.lineTo(x, y);
            }

            // Draw micro-nodes on selected intervals
            if (i % 7 === 0 && alpha > 0.04) {
              ctx.save();
              ctx.fillStyle = `rgba(200, 147, 90, ${alpha * 0.9})`;
              ctx.beginPath();
              ctx.arc(x, y, 1.2 + t * 1.4, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }

          ctx.strokeStyle = `rgba(200, 147, 90, 0.11)`;
          ctx.lineWidth = 1;
          ctx.stroke();

          // Second fine hairline harmonic
          ctx.beginPath();
          hasMoved = false;
          for (let i = 0; i < pointsPerArm; i++) {
            const t = i / pointsPerArm;
            const theta = armOffset + baseRotation * 0.92 + t * 3.8 + 0.18;
            const r = 18 + Math.pow(t, 1.6) * (maxRadius * 0.88);

            const x = cx + Math.cos(theta) * r;
            const y = cy + Math.sin(theta) * r;

            if (!hasMoved) {
              ctx.moveTo(x, y);
              hasMoved = true;
            } else {
              ctx.lineTo(x, y);
            }
          }
          ctx.strokeStyle = `rgba(158, 150, 141, 0.07)`;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }

        // Subtle ambient center core glint
        const coreGradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 140);
        coreGradient.addColorStop(0, "rgba(200, 147, 90, 0.05)");
        coreGradient.addColorStop(0.5, "rgba(200, 147, 90, 0.015)");
        coreGradient.addColorStop(1, "transparent");
        ctx.fillStyle = coreGradient;
        ctx.beginPath();
        ctx.arc(cx, cy, 140, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <div className="spiral-canvas-container" aria-hidden="true">
      <canvas ref={canvasRef} className="spiral-canvas" />
    </div>
  );
}
