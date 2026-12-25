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
  const count = `${value} ${value === 1 ? unit.slice(0, -1) : unit}`;
  return (
    <div className="range">
      <div className="range-label">
        <label htmlFor={id}>{label}</label>
        <span className="value-change" key={value}>
          {count}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        aria-valuetext={count}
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
