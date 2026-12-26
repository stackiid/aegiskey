import { useState } from "react";
import { faCircleInfo } from "@fortawesome/free-solid-svg-icons";
import { ModelReading } from "../components/ModelReading";
import { Range } from "../components/Range";
import { Icon } from "../components/Icon";
import {
  addsAfter,
  caseModes,
  measurePhrase,
  planPhrase,
  styleWord,
  maxPoolSize,
  type PhrasePlan,
} from "../core/engine/phraseRules";
import { edition } from "../core/wordlist/edition";
import type { Format } from "../features/formats";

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
  const extras = [digit && "digit", symbol && "symbol"]
    .filter(Boolean)
    .join(" and ");
  const description = extras
    ? " with a random " +
      extras +
      (placement === "end" ? " at the end" : " in each gap")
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
                {digit && <span className="pattern-digit">7</span>}
                {symbol && <span className="pattern-symbol">!</span>}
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

export function PassphrasePlanner({
  format,
}: {
  format: Extract<Format, { id: "passphrase" }>;
}) {
  const [length, setLength] = useState<number>(format.length);
  const [custom, setCustom] = useState(false);
  const [size, setSize] = useState("2048");
  const [mode, setMode] = useState<PhrasePlan["mode"]>("capitalize");
  const [separator, setSeparator] = useState("-");
  const [digit, setDigit] = useState(false);
  const [symbol, setSymbol] = useState(false);
  const [between, setBetween] = useState(false);
  const pool = custom ? Number(size) : format.pool;
  const validPool = Number.isInteger(pool) && pool >= 2 && pool <= maxPoolSize;
  const canPlace = length > 1 && (digit || symbol);
  const plan =
    length > 0 && validPool
      ? planPhrase(length, {
          mode,
          separator,
          digit,
          symbol,
          placement: canPlace && between ? "between" : "end",
        })
      : null;
  const model = plan ? measurePhrase(plan, pool) : null;
  return (
    <div className="planner-layout phrase-planner">
      <section className="panel">
        <h2>Model settings</h2>
        <Range
          label="Word count"
          unit="words"
          value={length}
          max={format.max}
          onChange={setLength}
        />
        <div className="field">
          <label htmlFor="wordlist">Wordlist</label>
          <select
            className="control-select"
            id="wordlist"
            value={custom ? "custom" : "local"}
            onChange={(e) => setCustom(e.currentTarget.value === "custom")}
          >
            <option value="local">
              Offline list · {edition.count.toLocaleString("en-US")} words
            </option>
            <option value="custom">Hypothetical size</option>
          </select>
        </div>
        {custom && (
          <div className="field">
            <label htmlFor="pool">Hypothetical wordlist size</label>
            <input
              id="pool"
              type="number"
              min="2"
              max={maxPoolSize}
              step="1"
              value={size}
              aria-invalid={!validPool}
              aria-describedby="pool-help"
              onChange={(e) => setSize(e.currentTarget.value)}
            />
            <small id="pool-help">
              Count only words made of letters. Treat case variants as one word.
            </small>
          </div>
        )}
        <div className="phrase-fields">
          <div className="field">
            <label htmlFor="case">Letter case</label>
            <select
              className="control-select"
              id="case"
              value={mode}
              onChange={(e) => {
                const selected = caseModes.find(
                  (item) => item === e.currentTarget.value,
                );
                if (selected) setMode(selected);
              }}
            >
              <option value="capitalize">Capitalize</option>
              <option value="lowercase">lowercase</option>
              <option value="uppercase">UPPERCASE</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="separator">Separator</label>
            <select
              className="control-select"
              id="separator"
              value={separator}
              disabled={length < 2}
              onChange={(e) => setSeparator(e.currentTarget.value)}
            >
              {separators.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <fieldset>
          <legend>Random additions</legend>
          <div className="check-grid">
            <label className="check">
              <input
                type="checkbox"
                checked={digit}
                onChange={(e) => setDigit(e.currentTarget.checked)}
              />
              Digit
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={symbol}
                onChange={(e) => setSymbol(e.currentTarget.checked)}
              />
              Symbol
            </label>
          </div>
        </fieldset>
        {(digit || symbol) && (
          <div className="field">
            <label htmlFor="placement">Placement</label>
            <select
              id="placement"
              className="control-select"
              disabled={!canPlace}
              value={between && canPlace ? "between" : "end"}
              onChange={(e) => setBetween(e.currentTarget.value === "between")}
            >
              <option value="end">Once at the end</option>
              <option value="between">Between every pair of words</option>
            </select>
          </div>
        )}
        {length === 1 && (
          <p className="hint">
            A single word has no gaps. Additions go at the end.
          </p>
        )}
      </section>
      <section className="model-result" aria-label="Model result">
        <ModelReading
          length={length}
          max={format.max}
          bits={model?.entropyBits ?? null}
        />
        {model && plan ? (
          <>
            <p>
              {pool.toLocaleString("en-US")} choices per word, with repeats
              allowed.
            </p>
            <div className="example-block">
              <h2 className="overline">FORMAT EXAMPLE</h2>
              <Pattern plan={plan} />
              {(digit || symbol) && (
                <p className="pattern-key">
                  {digit && symbol
                    ? "The 7 and ! show where each random digit and symbol would go."
                    : digit
                      ? "Each 7 stands for a random digit from 0 to 9."
                      : "Each ! stands for a random symbol."}
                </p>
              )}
            </div>
            <dl className="phrase-stats">
              <div>
                <dt>Word choices</dt>
                <dd>{model.wordBits.toFixed(1)} bits</dd>
              </div>
              <div>
                <dt>Random additions</dt>
                <dd>{model.extraBits.toFixed(1)} bits</dd>
              </div>
              <div>
                <dt>Length</dt>
                <dd>
                  {custom
                    ? "Depends on word lengths"
                    : `${length * edition.minLength + model.fixedLength}–${length * edition.maxLength + model.fixedLength} characters`}
                </dd>
              </div>
            </dl>
          </>
        ) : (
          <p role="status">
            {!length
              ? "Choose at least one word."
              : "Enter a whole pool size from 2 to 100,000."}
          </p>
        )}
        <div className="result-note">
          <Icon icon={faCircleInfo} />
          <span>
            Fixed separators and letter case add zero bits. Each extra digit has
            10 choices and each extra symbol has 12.
          </span>
        </div>
      </section>
    </div>
  );
}
