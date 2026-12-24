import type { CSSProperties } from "react";

export type BatSVGProps = {
  size?: number | string;
  flapSpeed?: number;
  rimLight?: boolean | number;
  fillColor?: string;
  rimColor?: string;
  className?: string;
  style?: CSSProperties;
};

/**
 * Sleek 3/4 horizontal flying bat silhouette facing right (+x).
 * Far and near wings pivot independently around shoulder joints for fluid wingbeats.
 */
export default function BatSVG({
  size = 64,
  flapSpeed = 0.32,
  rimLight = 0.85,
  fillColor = "#181512",
  rimColor = "#FFD60A",
  className = "",
  style,
}: BatSVGProps) {
  const rimOpacity = typeof rimLight === "boolean" ? (rimLight ? 0.9 : 0) : rimLight;

  const svgStyle = {
    width: typeof size === "number" ? `${size}px` : size,
    height: "auto",
    "--flap-speed": `${flapSpeed}s`,
    "--rim-opacity": String(rimOpacity),
    ...style,
  } as CSSProperties;

  return (
    <svg
      viewBox="0 0 180 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`bat-svg ${flapSpeed > 0 ? "is-flapping" : ""} ${className}`}
      style={svgStyle}
      aria-hidden="true"
    >
      {/* Far Wing pivoted at shoulder joint (96, 51) */}
      <g className="bat-wing-far">
        <path
          d="M96 51 C82 32, 60 16, 36 12 C48 26, 52 38, 48 50 C62 45, 76 47, 88 55 Z"
          fill={fillColor}
          opacity="0.82"
        />
        <path
          className="bat-rim-edge"
          d="M96 51 C82 32, 60 16, 36 12"
          stroke={rimColor}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>

      {/* Streamlined Body, Twin Ears & Swept Tail facing right */}
      <g className="bat-body">
        <path
          d="M42 62 C64 60, 82 54, 102 48 L108 35 L114 43.5 L120 37 L121.5 45.5 L129 50 C123 57, 110 63, 94 65 C76 67, 57 65, 42 62 Z"
          fill={fillColor}
        />
        <path
          className="bat-rim-edge"
          d="M102 48 L108 35 L114 43.5 L120 37 L121.5 45.5 L129 50"
          stroke={rimColor}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Near Wing pivoted at shoulder joint (94, 54) */}
      <g className="bat-wing-near">
        <path
          d="M94 54 C78 30, 50 18, 22 22 C36 36, 42 50, 38 66 C54 56, 68 58, 78 68 C84 59, 90 57, 94 54 Z"
          fill={fillColor}
        />
        <path
          className="bat-rim-edge"
          d="M94 54 C78 30, 50 18, 22 22"
          stroke={rimColor}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
