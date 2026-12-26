import { useState } from "react";
import { Range } from "../../components/Range";
import { ModelReading } from "../../components/ModelReading";
import { generatePin, planPin } from "../../core/engine/pin";
import { ResultPanel } from "./ResultPanel";
import type { Format } from "../formats";

export function PinGenerator({
  format,
}: {
  format: Extract<Format, { id: "pin" }>;
}) {
  const [settings, setSettings] = useState({
    length: Number(format.length),
    noAdjacentRepeat: false,
    noAllIdentical: false,
  });
  const { length, noAdjacentRepeat, noAllIdentical } = settings;
  const problem = !length
    ? "Choose a length greater than zero."
    : noAllIdentical && length < 2
      ? "Choose at least two digits or allow identical digits."
      : "";
  const bits = problem ? null : planPin(length, settings).entropyBits;
  return (
    <div className="planner-layout generator-layout">
      <section className="panel">
        <h2>PIN settings</h2>
        <Range
          label="Length"
          unit="digits"
          value={length}
          max={format.max}
          onChange={(n) => setSettings({ ...settings, length: n })}
        />
        <label className="option-row">
          <input
            type="checkbox"
            checked={noAdjacentRepeat}
            onChange={(e) =>
              setSettings({
                ...settings,
                noAdjacentRepeat: e.currentTarget.checked,
              })
            }
          />
          Prevent adjacent repeats
        </label>
        <label className="option-row">
          <input
            type="checkbox"
            checked={noAllIdentical}
            onChange={(e) =>
              setSettings({
                ...settings,
                noAllIdentical: e.currentTarget.checked,
              })
            }
          />
          Prevent all digits being identical
        </label>
        <p className="hint">
          Leading zeroes are preserved. Each restriction reduces the number of
          possible PINs.
        </p>
      </section>
      <div className="generator-right">
        <ResultPanel
          noun="PIN"
          problem={problem}
          settings={settings}
          generate={() => ({
            value: generatePin(length, settings).value,
            detail: `${length} ${length === 1 ? "digit" : "digits"}`,
          })}
        />
        <section className="model-result" aria-label="Generation estimate">
          <ModelReading length={length} max={format.max} bits={bits} />
          <p>
            {noAdjacentRepeat
              ? "10 possible first digits, then 9 choices for each remaining digit."
              : noAllIdentical
                ? "The 10 all-identical combinations are excluded."
                : "10 choices per position, including zero."}
          </p>
        </section>
      </div>
    </div>
  );
}
