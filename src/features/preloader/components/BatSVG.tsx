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

export default function BatSVG({
  size = 180,
  flapSpeed = 0.42,
  rimLight = 0.6,
  fillColor = "#080A10",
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
      viewBox="0 0 240 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`bat-svg ${flapSpeed > 0 ? "is-flapping" : ""} ${className}`}
      style={svgStyle}
      aria-hidden="true"
    >
      {/* Left Wing Group pivoted at shoulder joint (110, 56) */}
      <g className="bat-wing-left">
        <path
          d="M111 54 C96 38, 64 24, 14 26 C26 42, 32 58, 28 76 C45 64, 62 67, 74 79 C84 68, 97 67, 110 73 Z"
          fill={fillColor}
        />
        <path
          className="bat-rim-edge"
          d="M110 53.5 C95 37.5, 63 23.5, 14 26"
          stroke={rimColor}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      {/* Right Wing Group pivoted at shoulder joint (130, 56) */}
      <g className="bat-wing-right">
        <path
          d="M129 54 C144 38, 176 24, 226 26 C214 42, 208 58, 212 76 C195 64, 178 67, 166 79 C156 68, 143 67, 130 73 Z"
          fill={fillColor}
        />
        <path
          className="bat-rim-edge"
          d="M130 53.5 C145 37.5, 177 23.5, 226 26"
          stroke={rimColor}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      {/* Central Body & Ears */}
      <g className="bat-body">
        <path
          d="M110 54 L113 33 L117.5 44 C119 43.2, 121 43.2, 122.5 44 L127 33 L130 54 C132 63, 130 76, 124 84 L120 96 L116 84 C110 76, 108 63, 110 54 Z"
          fill={fillColor}
        />
        <path
          className="bat-rim-edge"
          d="M113 33 L117.5 44 C119 43.2, 121 43.2, 122.5 44 L127 33"
          stroke={rimColor}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
