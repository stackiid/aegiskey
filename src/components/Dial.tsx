// Tick marks encode the selected length within the range of the explorer.
export function Dial({ fraction }: { fraction: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 176 176" className="dial">
      <circle cx="88" cy="88" r="82" className="dial-edge" />
      <circle cx="88" cy="88" r="64" className="dial-edge" />
      {Array.from({ length: 60 }, (_, i) => (
        <path
          key={i}
          d={i % 5 === 0 ? "M88 10v13" : "M88 12v8"}
          transform={`rotate(${i * 6} 88 88)`}
          stroke={i / 60 < fraction ? "#c0f795" : "#56826d"}
          strokeWidth={i % 5 === 0 ? 2.4 : 1.4}
        />
      ))}
      <circle
        cx="88"
        cy="88"
        r="53"
        fill="none"
        stroke="#527964"
        strokeDasharray="2 5"
      />
      <g fill="none" stroke="#bcf3a1" strokeWidth="3.6" strokeLinejoin="round">
        <path d="M73 85v-11a15 15 0 0 1 30 0v11" />
        <rect x="65" y="83" width="46" height="34" rx="7" />
      </g>
      <circle cx="88" cy="96" r="3.5" fill="#bcf3a1" />
      <path d="M88 98v7" stroke="#bcf3a1" strokeWidth="3" />
    </svg>
  );
}
