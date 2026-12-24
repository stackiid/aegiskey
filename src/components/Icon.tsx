import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
export function Icon({
  icon,
  className = "",
}: {
  icon: IconDefinition;
  className?: string;
}) {
  const [width, height, , , data] = icon.icon;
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
