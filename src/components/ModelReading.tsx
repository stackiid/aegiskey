import { Dial } from "./Dial";

export function ModelReading({
  bits,
  length,
  max,
}: {
  bits: number | null;
  length: number;
  max: number;
}) {
  return (
    <div className="model-reading">
      <div>
        <p className="overline">THEORETICAL ENTROPY</p>
        <p className="result-number" aria-live="polite" aria-atomic="true">
          {bits === null ? (
            <span className="unavailable">Unavailable</span>
          ) : (
            <>
              <span key={bits} className="value-change">
                {bits.toFixed(1)}
              </span>{" "}
              <small>bits</small>
            </>
          )}
        </p>
      </div>
      <Dial value={length} max={max} showCount />
    </div>
  );
}
