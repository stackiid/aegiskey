import { useState, useEffect } from "react";
import { ModelReading } from "../../components/ModelReading";
import { Range } from "../../components/Range";
import {
  addsAfter,
  caseModes,
  measurePhrase,
  planPhrase,
  styleWord,
  validSeparator,
  type PhrasePlan,
} from "../../core/engine/phraseRules";
import { generatePassphrase } from "../../core/engine/passphrase";
import { edition } from "../../core/wordlist/edition";
import { standardSymbols } from "../../core/engine/alphabet";
import type { Format } from "../formats";
import { ResultPanel } from "./ResultPanel";
const separators = [
  ["-", "Hyphen  -"],
  ["_", "Underscore  _"],
  [".", "Period  ."],
  [" ", "Space"],
  ["/", "Slash  /"],
  ["+", "Plus  +"],
  [":", "Colon  :"],
  ["|", "Bar  |"],
  ["~", "Tilde  ~"],
] as const;

function Pattern({ plan }: { plan: PhrasePlan }) {
  const { wordCount, separator, mode, digit, symbol, placement } = plan;
  const boundary =
    separators.find(([mark]) => mark === separator)?.[1] ?? separator;
  const extras = [
    digit && `${plan.digits} digit(s)`,
    symbol && `${plan.symbols} symbol(s)`,
  ]
    .filter(Boolean)
    .join(" and ");
  const description = extras
    ? " with " +
      extras +
      (placement === "end"
        ? " at the end"
        : placement === "random"
          ? " in one random gap"
          : " in each gap")
    : "";
  const positions =
    wordCount > 6
      ? [0, 1, null, wordCount - 1]
      : Array.from({ length: wordCount }, (_, i) => i);
  return (
    <div
      className="pattern"
      role="img"
      aria-label={`Format example, ${wordCount} ${mode} ${wordCount === 1 ? "word" : "words"}${wordCount > 1 ? ", separator " + boundary : ""}${description}`}
    >
      {positions.map((index) =>
        index === null ? (
          <span key="omitted" className="pattern-omitted">
            +{wordCount - 3} words
          </span>
        ) : (
          <span key={index} className="pattern-part">
            <span className="pattern-word">{styleWord("word", mode)}</span>
            {addsAfter(plan, index) && (
              <>
                {digit && (
                  <span className="pattern-digit">
                    {"7".repeat(plan.digits)}
                  </span>
                )}
                {symbol && (
                  <span className="pattern-symbol">
                    {"!".repeat(plan.symbols)}
                  </span>
                )}
              </>
            )}
            {index < wordCount - 1 && (
              <span className="pattern-separator">
                {separator === " " ? "␣" : separator}
              </span>
            )}
          </span>
        ),
      )}
    </div>
  );
}

const hosted =
  import.meta.env.MODE !== "standalone" && /^https?:$/.test(location.protocol);
const loadLocal = () => import("../../core/wordlist/local");
type Settings = {
  length: number;
  mode: PhrasePlan["mode"];
  separator: string;
  customSeparator: string;
  digits: number;
  symbols: number;
  placement: PhrasePlan["placement"];
  unique: boolean;
  online: boolean;
};
export function PassphraseGenerator({
  format,
}: {
  format: Extract<Format, { id: "passphrase" }>;
}) {
  const [settings, setSettings] = useState<Settings>({
    length: format.length,
    mode: "capitalize",
    separator: "-",
    customSeparator: "::",
    digits: 0,
    symbols: 0,
    placement: "end",
    unique: false,
    online: false,
  });
  function update(next: Partial<Settings>) {
    setSettings((current) => ({ ...current, ...next }));
  }
  const {
    length,
    mode,
    separator,
    customSeparator,
    digits,
    symbols,
    placement,
    unique,
    online,
  } = settings;
  const boundary =
    length < 2 ? "-" : separator === "custom" ? customSeparator : separator;
  const canPlace = length > 1 && !!(digits || symbols);
  const problem = !length
    ? "Choose at least one word."
    : !validSeparator(boundary) ||
        (length > 1 && separator === "custom" && !customSeparator)
      ? "Use 1 to 8 punctuation marks or spaces. Choose No separator to join words."
      : "";
  const plan = problem
    ? null
    : planPhrase(length, {
        mode,
        separator: boundary,
        digits,
        symbols,
        placement: canPlace ? placement : "end",
        unique,
      });
  const estimate = plan && !online ? measurePhrase(plan, edition.count) : null;
  useEffect(() => {
    void loadLocal().catch(() => {});
  }, []);
  async function create(signal: AbortSignal) {
    if (!plan) throw new Error("Invalid settings.");
    const { localPool } = await loadLocal();
    signal.throwIfAborted();
    let refreshed = false;
    let result: ReturnType<typeof generatePassphrase>;
    if (online && hosted) {
      const service = await import("../../core/wordlist/service").catch(
        () => null,
      );
      signal.throwIfAborted();
      const generated = service
        ? await service.passphrases.generate(length, plan, signal)
        : { ...generatePassphrase(localPool, length, plan), source: "local" };
      refreshed = generated.source === "remote";
      result = generated;
    } else result = generatePassphrase(localPool, length, plan);
    const { characterCount, wordCount, poolSize, entropyBits, value } = result;
    const source = refreshed
      ? "Refreshed list"
      : "Online list unavailable. Used the offline list";
    const detail = `${wordCount} ${wordCount === 1 ? "word" : "words"} · ${characterCount} characters`;
    return {
      value,
      detail: online
        ? detail +
          (refreshed ? " · Refreshed" : " · Offline") +
          (entropyBits === null ? "" : " · " + entropyBits.toFixed(1) + " bits")
        : detail,
      note: online
        ? `${source} · ${poolSize.toLocaleString("en-US")} words`
        : "",
    };
  }
  return (
    <div className="planner-layout generator-layout phrase-planner">
      <section className="panel">
        <h2>Passphrase settings</h2>
        <Range
          label="Word count"
          unit="words"
          value={length}
          max={format.max}
          onChange={(n) => update({ length: n })}
        />
        <div className="phrase-fields">
          <div className="field">
            <label htmlFor="case">Letter case</label>
            <select
              className="control-select"
              id="case"
              value={mode}
              onChange={(e) =>
                update({
                  mode:
                    caseModes.find((item) => item === e.currentTarget.value) ??
                    "capitalize",
                })
              }
            >
              <option value="capitalize">Capitalize</option>
              <option value="lowercase">lowercase</option>
              <option value="uppercase">UPPERCASE</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="separator">Separator</label>
            <select
              id="separator"
              className="control-select"
              disabled={length < 2}
              value={separator}
              onChange={(e) => update({ separator: e.currentTarget.value })}
            >
              {separators.map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
              <option value="">No separator</option>
              <option value="custom">Custom</option>
            </select>
          </div>
        </div>
        {separator === "custom" && length > 1 && (
          <div className="field">
            <label htmlFor="custom-separator">Custom separator</label>
            <input
              id="custom-separator"
              value={customSeparator}
              onChange={(e) =>
                update({ customSeparator: e.currentTarget.value })
              }
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        )}
        <label className="option-row">
          <input
            type="checkbox"
            checked={unique}
            onChange={(e) => update({ unique: e.currentTarget.checked })}
          />
          Prevent repeated words
        </label>
        <fieldset>
          <legend>Random additions</legend>
          <div className="check-grid">
            {(["digits", "symbols"] as const).map((key) => (
              <div key={key}>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={settings[key] > 0}
                    onChange={(e) =>
                      update({ [key]: e.currentTarget.checked ? 1 : 0 })
                    }
                  />
                  {key === "digits" ? "Digit" : "Symbol"}
                </label>
                {settings[key] > 0 && (
                  <select
                    aria-label={
                      key === "digits" ? "Extra digits" : "Extra symbols"
                    }
                    className="control-select extra-quantity"
                    value={settings[key]}
                    onChange={(e) =>
                      update({ [key]: Number(e.currentTarget.value) })
                    }
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? key.slice(0, -1) : key}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            ))}
          </div>
          {symbols > 0 && (
            <p className="hint">
              Random symbols come from <code>{standardSymbols}</code>.
            </p>
          )}
        </fieldset>
        {!!(digits || symbols) && (
          <div className="field">
            <label htmlFor="placement">Placement</label>
            <select
              className="control-select"
              id="placement"
              disabled={!canPlace}
              value={canPlace ? placement : "end"}
              onChange={(e) =>
                update({
                  placement: e.currentTarget.value as Settings["placement"],
                })
              }
            >
              <option value="end">Once at the end</option>
              <option value="between">Between every pair of words</option>
              <option value="random">In one random gap</option>
            </select>
          </div>
        )}
        {length === 1 && (
          <p className="hint">
            A single word has no gaps. Additions go at the end.
          </p>
        )}
        {hosted ? (
          <div className="field">
            <label htmlFor="wordlist">Wordlist</label>
            <select
              className="control-select"
              id="wordlist"
              value={online ? "online" : "local"}
              onChange={(e) =>
                update({ online: e.currentTarget.value === "online" })
              }
            >
              <option value="local">Offline list · 7,772 words</option>
              <option value="online">Refresh online when generating</option>
            </select>
            {online && (
              <small>
                Generate requests vocabulary from Random Word API when needed.
                The provider sees network metadata. After seven phrases the list
                refreshes. A failed request uses the built-in list, with a delay
                before retrying.
              </small>
            )}
          </div>
        ) : (
          <p className="hint">
            Offline list · 7,772 words. No download needed.
          </p>
        )}
      </section>
      <div className="generator-right">
        <ResultPanel
          noun="passphrase"
          settings={settings}
          problem={problem}
          generate={create}
        />
        <section className="model-result" aria-label="Generation estimate">
          {online ? (
            <p>
              Each result uses the wordlist available at generation time. Its
              source and size appear with the results.
            </p>
          ) : (
            <ModelReading
              length={length}
              max={format.max}
              bits={estimate?.entropyBits ?? null}
            />
          )}
          {plan && (
            <>
              {!online && (
                <p>
                  {edition.count.toLocaleString("en-US")} words ·{" "}
                  {unique ? "No repeats" : "Repeats allowed"}
                </p>
              )}
              {!boundary && (
                <p className="source-note">
                  Joined words can share the same spelling. No entropy estimate
                  is shown.
                </p>
              )}
              <div className="example-block">
                <h2 className="overline">FORMAT EXAMPLE</h2>
                <Pattern plan={plan} />
                {!!(digits || symbols) && (
                  <p className="pattern-key">
                    Digits and symbols here only show placement.{" "}
                    {placement === "random" &&
                      canPlace &&
                      "The actual gap is random."}
                  </p>
                )}
              </div>
              {estimate && (
                <dl className="phrase-stats">
                  <div>
                    <dt>Word choices</dt>
                    <dd>{estimate.wordBits.toFixed(1)} bits</dd>
                  </div>
                  <div>
                    <dt>Random additions</dt>
                    <dd>{estimate.extraBits.toFixed(1)} bits</dd>
                  </div>
                  <div>
                    <dt>Length</dt>
                    <dd>
                      {length * edition.minLength + estimate.fixedLength}–
                      {length * edition.maxLength + estimate.fixedLength}{" "}
                      characters
                    </dd>
                  </div>
                </dl>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
