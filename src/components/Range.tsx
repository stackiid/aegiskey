import { useId } from "react";
import type { CSSProperties } from "react";
export function Range({
  label,
  value,
  max,
  min = 0,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  min?: number;
  unit: string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div className="range">
      <div className="range-label">
        <label htmlFor={id}>{label}</label>
        <span>
          {value} {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        aria-valuetext={`${value} ${unit}`}
        style={
          {
            "--position": `${(100 * (value - min)) / (max - min)}%`,
          } as CSSProperties
        }
        onChange={(e) => onChange(e.currentTarget.valueAsNumber)}
      />
    </div>
  );
}
