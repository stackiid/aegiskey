import { useId, type CSSProperties } from "react";

function Scale({ color }: { color: string }) {
  return (
    <g fill="none" stroke={color} transform="rotate(-90 88 88)">
      <circle
        cx="88"
        cy="88"
        r="72"
        pathLength="60"
        strokeDasharray=".2 .8"
        strokeWidth="8"
      />
      <circle
        cx="88"
        cy="88"
        r="72"
        pathLength="12"
        strokeDasharray=".06 .94"
        strokeWidth="14"
      />
      <circle cx="88" cy="88" r="60" strokeWidth="2" />
    </g>
  );
}

// A single moving mask lights the ticks and arc together. The parent owns
// the accessible value, so the SVG never announces intermediate positions.
export function Dial({
  value,
  max,
  showCount = false,
}: {
  value: number;
  max: number;
  showCount?: boolean;
}) {
  const maskId = useId();
  const fraction = value / max;
  return (
    <svg aria-hidden="true" viewBox="0 0 176 176" className="dial">
      <defs>
        <mask
          id={maskId}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="176"
          height="176"
        >
          <circle
            className="dial-progress"
            cx="88"
            cy="88"
            r="69"
            fill="none"
            transform="rotate(-90 88 88)"
            stroke="white"
            strokeWidth="26"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={100 * (1 - fraction)}
          />
        </mask>
      </defs>
      <circle cx="88" cy="88" r="84" className="dial-edge" />
      <Scale color="#517964" />
      <g mask={`url(#${maskId})`}>
        <Scale color="#c0f795" />
      </g>
      <g
        className="dial-pointer"
        style={{ "--angle": `${fraction}turn` } as CSSProperties}
      >
        <circle cx="88" cy="28" r="8" fill="#c0f795" opacity=".16" />
        <circle
          cx="88"
          cy="28"
          r="4"
          fill="#e3ffbf"
          stroke="#183d30"
          strokeWidth="1.5"
        />
      </g>
      {showCount ? (
        <g textAnchor="middle">
          <text x="88" y="96" className="dial-value">
            {value}
          </text>
          <text x="88" y="119" className="dial-max">
            of {max}
          </text>
        </g>
      ) : (
        <>
          <circle
            className="lock-ring"
            cx="88"
            cy="88"
            r="48"
            fill="none"
            stroke="#bcf3a1"
            opacity="0"
          />
          <g
            fill="none"
            stroke="#bcf3a1"
            strokeWidth="3.6"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <path className="lock-shackle" d="M73 85V75a15 15 0 0 1 30 0v10" />
            <rect x="65" y="83" width="46" height="34" rx="7" fill="#204b39" />
          </g>
          <circle cx="88" cy="96" r="3.5" fill="#bcf3a1" />
          <path d="M88 98v7" stroke="#bcf3a1" strokeWidth="3" />
        </>
      )}
    </svg>
  );
}
