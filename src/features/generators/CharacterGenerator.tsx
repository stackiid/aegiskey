import { useState } from "react";
import { Range } from "../../components/Range";
import { ModelReading } from "../../components/ModelReading";
import { ResultPanel } from "./ResultPanel";
import {
  groups,
  similarCharacters,
  standardSymbols,
  filterAlphabet,
  type Group,
} from "../../core/engine/alphabet";
import {
  category,
  customAlphabet,
  generateCharacter,
  generateCustom,
  planCharacter,
  planCustom,
  customMax,
  type CharacterOptions,
} from "../../core/engine/character";
import type { Format } from "../formats";

type Settings = {
  length: number;
  selected: Group[];
  capitalize: boolean;
  requireAll: boolean;
  excludeSimilar: boolean;
  excluded: string;
  allowed: string;
};
function resolve(settings: Settings, custom: boolean) {
  const {
    length,
    selected,
    capitalize,
    requireAll,
    excludeSimilar,
    excluded,
    allowed,
  } = settings;
  const lower = selected.includes("lowercase");
  const upper = selected.includes("uppercase");
  const mode: CharacterOptions["mode"] =
    lower && upper
      ? capitalize
        ? "capitalize"
        : "mixed"
      : lower
        ? "lowercase"
        : upper
          ? "uppercase"
          : "none";
  const required = custom || requireAll ? selected : [];
  const restrictions = { excludeSimilar, excluded, required };
  const config = {
    ...restrictions,
    mode,
    digits: selected.includes("digits"),
    symbols: selected.includes("symbols"),
  };
  const customConfig = { ...restrictions, allowed };
  let problem = "";
  let alphabet: string[] = [];
  let bits: number | null = null;
  let first = 0;
  if (!length) problem = "Choose a length greater than zero.";
  else if (!custom && !selected.length)
    problem = "Select at least one character group.";
  else if (custom && !allowed)
    problem = "Enter the characters this password can use.";
  try {
    const source = custom
      ? customAlphabet(allowed)
      : groups
          .filter((g) => selected.includes(g.id))
          .map((g) => g.characters)
          .join("");
    if (!custom && (/[^!-~]/.test(excluded) || excluded.length > 256))
      problem =
        "Use up to 256 visible ASCII characters without spaces for exclusions.";
    alphabet = filterAlphabet(
      source,
      excludeSimilar,
      custom ? customAlphabet(excluded) : excluded,
    );
    if (!problem && !alphabet.length)
      problem =
        "Your exclusions removed every character. Allow more characters.";
    if (
      !problem &&
      !custom &&
      capitalize &&
      !alphabet.some((c) => category(c) === "uppercase")
    )
      problem = "Allow an uppercase first letter or turn off capitalization.";
    if (
      !problem &&
      !custom &&
      capitalize &&
      length > 1 &&
      !alphabet.some((c) => category(c) !== "uppercase")
    )
      problem =
        "Allow a lowercase letter, digit or symbol after the capital initial.";
    if (!problem && alphabet.length === 1)
      problem = "Allow at least two distinct characters.";
    const missing = groups.find(
      (g) =>
        required.includes(g.id) && !alphabet.some((c) => category(c) === g.id),
    );
    if (!problem && missing)
      problem = `The required group “${missing.label}” has no eligible characters.`;
    if (!problem && required.length > length)
      problem = "Increase the length to fit all required groups.";
    if (!problem) {
      const plan = custom
        ? planCustom(length, customConfig)
        : planCharacter(length, config);
      bits = plan.minEntropyBits;
      first = plan.prefix?.length ?? 0;
    }
  } catch {
    problem =
      problem ||
      "Check the character lists. Use visible characters, allow at least two possible results and leave room for required groups.";
  }
  const counts = groups.map((g) => ({
    ...g,
    size: alphabet.filter((c) => category(c) === g.id).length,
  }));
  return {
    problem,
    counts,
    pool: alphabet.length,
    bits,
    first,
    generate: () => {
      const result = custom
        ? generateCustom(length, customConfig)
        : generateCharacter(length, config);
      return {
        value: result.value,
        detail: `${[...result.value].length} ${length === 1 ? "character" : "characters"}`,
      };
    },
  };
}
export function CharacterGenerator({
  format,
}: {
  format: Extract<Format, { id: "character" | "custom" }>;
}) {
  const custom = format.id === "custom";
  const [settings, setSettings] = useState<Settings>(() => ({
    length: format.length,
    selected: custom ? [] : ["lowercase", "uppercase", "digits"],
    capitalize: !custom,
    requireAll: false,
    excludeSimilar: false,
    excluded: "",
    allowed: groups
      .slice(0, 3)
      .map((g) => g.characters)
      .join(""),
  }));
  function update(change: Partial<Settings>) {
    setSettings((current) => ({ ...current, ...change }));
  }
  const {
    length,
    selected,
    capitalize,
    requireAll,
    allowed,
    excluded,
    excludeSimilar,
  } = settings;
  const { problem, counts, pool, bits, first, generate } = resolve(
    settings,
    custom,
  );
  const both = selected.includes("lowercase") && selected.includes("uppercase");
  return (
    <div className="planner-layout generator-layout">
      <section className="panel">
        <h2>{custom ? "Custom rules" : "Password settings"}</h2>
        <Range
          label="Length"
          value={length}
          max={custom ? customMax : format.max}
          unit="characters"
          onChange={(n) => update({ length: n })}
        />
        {custom && (
          <div className="field">
            <label htmlFor="allowed">Allowed characters</label>
            <input
              id="allowed"
              className="alphabet-field"
              value={allowed}
              autoComplete="off"
              spellCheck={false}
              autoCapitalize="none"
              onChange={(e) => update({ allowed: e.currentTarget.value })}
            />
            <div className="preset-list">
              {groups.map((g) => (
                <button
                  key={g.id}
                  className="quiet-btn"
                  onClick={() =>
                    update({
                      allowed: [...new Set(allowed + g.characters)].join(""),
                    })
                  }
                >
                  + {g.label}
                </button>
              ))}
              <button
                className="quiet-btn"
                onClick={() => update({ allowed: "" })}
              >
                Empty list
              </button>
            </div>
            <small>
              Enter literal characters, including your own symbols. Duplicates
              count once. Up to 512 visible characters per list, without spaces.
            </small>
          </div>
        )}
        <fieldset>
          <legend>
            {custom
              ? "Require at least one from each selected group"
              : "Character groups"}
          </legend>
          <div className="check-grid">
            {groups.map((g) => (
              <label key={g.id} className="check">
                <input
                  type="checkbox"
                  checked={selected.includes(g.id)}
                  onChange={(e) => {
                    const next = e.currentTarget.checked
                      ? [...selected, g.id]
                      : selected.filter((id) => id !== g.id);
                    update({
                      selected: next,
                      capitalize:
                        capitalize &&
                        next.includes("uppercase") &&
                        next.includes("lowercase"),
                    });
                  }}
                />
                {custom && g.id === "symbols" ? "Symbols / other" : g.label}
              </label>
            ))}
          </div>
          {!custom && (
            <>
              <p className="hint">
                Available symbols <code>{standardSymbols}</code>
              </p>
              {both && (
                <label className="option-row">
                  <input
                    type="checkbox"
                    checked={capitalize}
                    onChange={(e) =>
                      update({ capitalize: e.currentTarget.checked })
                    }
                  />
                  Capitalize first letter
                </label>
              )}
              {capitalize && (
                <p className="hint">
                  Start with a random capital. Later letters are lowercase.
                </p>
              )}
              <label className="option-row">
                <input
                  type="checkbox"
                  checked={requireAll}
                  onChange={(e) =>
                    update({ requireAll: e.currentTarget.checked })
                  }
                />
                Include every selected group
              </label>
            </>
          )}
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
              onChange={(e) =>
                update({ excludeSimilar: e.currentTarget.checked })
              }
            />
          </label>
        </fieldset>
        <div className="field">
          <label htmlFor="excluded">Characters to exclude (optional)</label>
          <input
            id="excluded"
            className="alphabet-field"
            autoComplete="off"
            spellCheck={false}
            autoCapitalize="none"
            value={excluded}
            onChange={(e) => update({ excluded: e.currentTarget.value })}
          />
        </div>
      </section>
      <div className="generator-right">
        <ResultPanel
          noun="password"
          settings={settings}
          problem={problem}
          generate={generate}
        />
        <section className="model-result" aria-label="Generation estimate">
          <ModelReading
            length={length}
            max={format.max}
            bits={bits}
            minimum={custom ? selected.length > 0 : requireAll}
          />
          <p>
            {first > 0
              ? `${first} uppercase choices first${length > 1 ? `, then ${pool - first} choices per position` : ""}.`
              : (custom && selected.length) || requireAll
                ? `${pool} eligible characters before required draws.`
                : `${pool} choices per position.`}
          </p>
          <div className="breakdown">
            <div className="pool-bar" aria-hidden="true">
              {counts.map((g) => (
                <span
                  key={g.id}
                  className={g.id}
                  style={{ flexGrow: g.size }}
                />
              ))}
            </div>
            <ul aria-label="Eligible characters by group">
              {counts.map((g) => (
                <li key={g.id}>
                  <span className={g.id} aria-hidden="true" />
                  {custom && g.id === "symbols" ? "Other" : g.label}{" "}
                  <b>{g.size}</b>
                </li>
              ))}
            </ul>
          </div>
          {((custom && selected.length > 0) || requireAll) && (
            <p className="source-note">
              Required groups are sampled first. The estimate accounts for the
              shuffle and unequal probabilities.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
