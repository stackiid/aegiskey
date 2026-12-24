import { useState } from "react";
import { faArrowLeft, faCircleInfo } from "@fortawesome/free-solid-svg-icons";
import { Range } from "../components/Range";
import { Icon } from "../components/Icon";
import { formats, groups, searchBits } from "../features/formats";
import type { Format } from "../features/formats";
export function FormatPlanner({ format }: { format: Format }) {
  const [length, setLength] = useState<number>(format.length);
  const [selected, setSelected] = useState<readonly string[]>([
    "Lowercase",
    "Uppercase",
    "Digits",
  ]);
  const [poolText, setPoolText] = useState(String(format.pool));
  const pool =
    format.id === "character"
      ? groups.reduce(
          (sum, g) => sum + (selected.includes(g.label) ? g.size : 0),
          0,
        )
      : format.id === "pin"
        ? 10
        : Number(poolText);
  const validPool = Number.isInteger(pool) && pool >= 2 && pool <= 100000;
  const bits = validPool ? searchBits(length, pool) : null;
  const problem =
    length === 0
      ? "Choose a length greater than zero."
      : !validPool
        ? format.id === "character"
          ? "Select at least one character group."
          : "Enter a whole pool size from 2 to 100,000."
        : "";
  return (
    <div className="shell page">
      <a href="#/formats" className="back-link">
        <Icon icon={faArrowLeft} /> Format guide
      </a>
      <p className="overline">FORMAT PLANNER</p>
      <h1>{format.name}</h1>
      <p className="page-intro">{format.description}</p>
      <div className="planner-layout">
        <section className="panel">
          <h2>Model settings</h2>
          <Range
            label={format.id === "passphrase" ? "Word count" : "Length"}
            unit={format.unit}
            max={format.max}
            value={length}
            onChange={setLength}
          />
          {format.id === "character" && (
            <fieldset>
              <legend>Character groups</legend>
              <div className="check-grid">
                {groups.map((g) => (
                  <label className="check" key={g.label}>
                    <input
                      type="checkbox"
                      checked={selected.includes(g.label)}
                      onChange={(e) =>
                        setSelected(
                          e.currentTarget.checked
                            ? [...selected, g.label]
                            : selected.filter((x) => x !== g.label),
                        )
                      }
                    />
                    {g.label}
                  </label>
                ))}
              </div>
              <p className="hint">
                The symbol group contains 12 distinct marks{" "}
                <code>!$%^&amp;*@~#-_?</code>.
              </p>
            </fieldset>
          )}
          {(format.id === "passphrase" || format.id === "custom") && (
            <div className="field">
              <label htmlFor="pool">
                {format.id === "passphrase"
                  ? "Hypothetical wordlist size"
                  : "Distinct eligible characters"}
              </label>
              <input
                id="pool"
                type="number"
                min="2"
                max="100000"
                step="1"
                value={poolText}
                onChange={(e) => setPoolText(e.currentTarget.value)}
                aria-invalid={!validPool}
                aria-describedby="pool-help"
              />
              <small id="pool-help">
                {format.id === "passphrase"
                  ? "This planner uses a hypothetical list. It does not fetch words."
                  : "Count each allowed character once after exclusions."}
              </small>
            </div>
          )}
          {format.id === "pin" && (
            <p className="hint">
              All ten digits are eligible. Leading zeroes and repeated digits
              are allowed in this model.
            </p>
          )}
        </section>
        <section className="model-result" aria-label="Model result">
          <p className="overline">THEORETICAL ENTROPY</p>
          <p className="result-number" aria-live="polite">
            {bits === null ? (
              "Unavailable"
            ) : (
              <>
                {bits.toFixed(1)} <small>bits</small>
              </>
            )}
          </p>
          {problem ? (
            <p role="status">{problem}</p>
          ) : (
            <p>
              {length} {format.unit} selected independently from{" "}
              {pool.toLocaleString("en-US")} choices per position.
            </p>
          )}
          <div className="result-note">
            <Icon icon={faCircleInfo} />
            <span>
              A model of uniform random choices. It cannot rate an existing
              password.
            </span>
          </div>
        </section>
      </div>
      <section className="read-section">
        <h2>How this format works</h2>
        <p>{format.details}</p>
        <p>
          This development version lets you explore settings. Password
          generation is scheduled for the tested engine integration.
        </p>
      </section>
      <nav className="related" aria-label="Other formats">
        {formats
          .filter((f) => f.id !== format.id)
          .map((f) => (
            <a key={f.id} href={`#/generator/${f.id}`}>
              {f.name}
            </a>
          ))}
      </nav>
    </div>
  );
}
