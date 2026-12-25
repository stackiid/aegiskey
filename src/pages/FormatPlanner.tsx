import { useState } from "react";
import { faArrowLeft, faCircleInfo } from "@fortawesome/free-solid-svg-icons";
import { Range } from "../components/Range";
import { Icon } from "../components/Icon";
import { formats, searchBits } from "../features/formats";
import { Dial } from "../components/Dial";
import {
  groups,
  similarCharacters,
  standardSymbols,
  filterAlphabet,
  type Group,
} from "../core/engine/alphabet";
import type { Format } from "../features/formats";
export function FormatPlanner({ format }: { format: Format }) {
  const [length, setLength] = useState<number>(format.length);
  const [selected, setSelected] = useState<readonly Group[]>([
    "lowercase",
    "uppercase",
    "digits",
  ]);
  const [poolText, setPoolText] = useState(String(format.pool));
  const [excludeSimilar, setExcludeSimilar] = useState(false);
  const counts = groups.map((group) => ({
    ...group,
    size: selected.includes(group.id)
      ? filterAlphabet(group.characters, excludeSimilar).length
      : 0,
  }));
  const pool =
    format.id === "character"
      ? counts.reduce((sum, g) => sum + g.size, 0)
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
                      checked={selected.includes(g.id)}
                      onChange={(e) =>
                        setSelected(
                          e.currentTarget.checked
                            ? [...selected, g.id]
                            : selected.filter((x) => x !== g.id),
                        )
                      }
                    />
                    {g.label}
                  </label>
                ))}
              </div>
              <p className="hint">
                The 12 symbols are <code>{standardSymbols}</code>.
              </p>
              <label className="similar-option">
                <span>
                  Exclude similar characters{" "}
                  <code>{similarCharacters.split("").join(" ")}</code>
                </span>
                <input
                  type="checkbox"
                  role="switch"
                  className="control-switch"
                  checked={excludeSimilar}
                  onChange={(e) => setExcludeSimilar(e.currentTarget.checked)}
                />
              </label>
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
          <div className="model-reading">
            <div>
              <p className="overline">THEORETICAL ENTROPY</p>
              <p
                className="result-number"
                aria-live="polite"
                aria-atomic="true"
              >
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
            <Dial value={length} max={format.max} showCount />
          </div>
          {problem ? (
            <p role="status">{problem}</p>
          ) : (
            <p>
              {length} {length === 1 ? format.unit.slice(0, -1) : format.unit}{" "}
              selected independently from {pool.toLocaleString("en-US")} choices
              per position.
            </p>
          )}
          {format.id === "character" && (
            <div className="breakdown">
              <div className="pool-bar" aria-hidden="true">
                {counts.map((group) => (
                  <span
                    className={group.id}
                    key={group.id}
                    style={{ flexGrow: group.size }}
                  />
                ))}
              </div>
              <ul aria-label="Eligible characters by group">
                {counts.map((group) => (
                  <li key={group.id}>
                    <span className={group.id} aria-hidden="true" />
                    {group.label} <b>{group.size}</b>
                  </li>
                ))}
              </ul>
            </div>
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
          This planner estimates the number of possible combinations. Password
          generation is still in development.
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
