import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
export function Icon({
  icon,
  className = "",
}: {
  icon: IconDefinition;
  className?: string;
}) {
  const [width, height, , , data] = icon.icon;
  if (icon.iconName === "lock")
    return (
      <svg
        aria-hidden="true"
        focusable="false"
        className={`icon lock-icon ${className}`}
        viewBox="0 0 24 24"
        fill="none"
      >
        <path
          d="M6.75 10V7.6a5.25 5.25 0 1 1 10.5 0V10"
          stroke="currentColor"
          strokeWidth="2.35"
          strokeLinecap="round"
        />
        <path
          fill="currentColor"
          fillRule="evenodd"
          d="M6 9.2h12a3 3 0 0 1 3 3v6.5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-6.5a3 3 0 0 1 3-3Zm5 6.7a1.7 1.7 0 1 1 2 0v1.6a1 1 0 1 1-2 0Z"
        />
      </svg>
    );
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={`icon ${className}`}
      viewBox={`0 0 ${width} ${height}`}
      fill="currentColor"
    >
      {(Array.isArray(data) ? data : [data]).map((path, i) => (
        <path key={i} d={path} />
      ))}
    </svg>
  );
}
