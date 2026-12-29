import "../styles/strength.css";
import { hrefFor } from "../app/links";
import { useNotify } from "../components/Notifications";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  faBookOpen,
  faEye,
  faEyeSlash,
  faKeyboard,
  faLock,
  faRepeat,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import { Icon } from "../components/Icon";
import {
  levels,
  maxUnits,
  type Assessment,
  type Signal,
} from "../core/strength/model";
import { createChecker, type Reading } from "../features/checker";

const advice: Record<Signal, [string, string]> = {
  common: [
    "Common password",
    "Start fresh with unrelated words instead of changing a few letters.",
  ],
  word: [
    "Familiar words or names",
    "Avoid personal references. If you use a phrase, choose each word at random.",
  ],
  keyboard: [
    "Keyboard pattern",
    "Avoid tracing a row or shape on the keyboard.",
  ],
  sequence: [
    "Predictable sequence",
    "Replace ordered letters, numbers or words with independent choices.",
  ],
  date: [
    "Date or year",
    "Leave out birthdays, anniversaries and predictable years.",
  ],
  repeat: [
    "Repeated character",
    "Use fresh choices for length instead of holding down a key.",
  ],
  block: [
    "Repeated block",
    "Replace repeated chunks with different, unrelated words.",
  ],
};
const status = {
  empty: "No estimate yet",
  long: "Entry too long",
  unavailable: "Check unavailable",
  checking: "Checking…",
} as const;

function Meter({ reading }: { reading: Reading }) {
  const level = typeof reading === "string" ? 0 : reading.level;
  const text =
    typeof reading === "string" ? status[reading] : levels[reading.level];
  const description = level ? `${text}, ${level} of 6` : text;
  return (
    <div className="strength-meter" data-level={level}>
      <p className="overline">ESTIMATED STRENGTH</p>
      <div className="strength-heading">
        <strong role="status" aria-atomic="true">
          {text}
          {level > 0 && <span className="sr-only">, {level} of 6</span>}
        </strong>
        <span aria-hidden="true">
          {level || "–"} <span>/ 6</span>
        </span>
      </div>
      <div
        className="strength-track"
        role="progressbar"
        aria-label="Estimated password strength"
        aria-valuemin={0}
        aria-valuemax={6}
        aria-valuenow={level}
        aria-valuetext={description}
      >
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <span key={n} className={n <= level ? "filled" : ""} />
        ))}
      </div>
    </div>
  );
}

function Report({ result }: { result: Assessment | null }) {
  return (
    <section className="pattern-report" aria-labelledby="report-heading">
      <h2 id="report-heading">{result ? "Pattern report" : "What we check"}</h2>
      {result ? (
        <>
          <p className="character-count">
            {result.characters}{" "}
            {result.characters === 1 ? "character" : "characters"}
          </p>
          <ul className="category-list" aria-label="Character types">
            {result.categories.map((category) => (
              <li key={category}>{category}</li>
            ))}
          </ul>
          <ul className="pattern-list">
            {result.signals.map((signal) => (
              <li key={signal}>
                <div>
                  <h3>{advice[signal][0]}</h3>
                  <p>{advice[signal][1]}</p>
                </div>
              </li>
            ))}
            {!result.signals.length && (
              <li>
                <div>
                  <h3>No familiar pattern detected</h3>
                  <p>
                    The checker can miss personal details and words in other
                    languages.
                  </p>
                </div>
              </li>
            )}
            <li>
              <div>
                {result.level <= 4 ? (
                  <>
                    <h3>Make it harder to guess</h3>
                    <p>
                      Try a longer password with random characters or several
                      randomly chosen words.
                    </p>
                  </>
                ) : (
                  <>
                    <h3>Keep it unique</h3>
                    <p>
                      Use a different password for each account, even with a
                      high estimate.
                    </p>
                  </>
                )}
              </div>
            </li>
          </ul>
        </>
      ) : (
        <ul className="pattern-list">
          <li>
            <Icon icon={faBookOpen} />
            <div>
              <h3>Common words</h3>
              <p>Familiar passwords, names and English words.</p>
            </div>
          </li>
          <li>
            <Icon icon={faKeyboard} />
            <div>
              <h3>Predictable sequences</h3>
              <p>Keyboard paths, ordered digits and dates.</p>
            </div>
          </li>
          <li>
            <Icon icon={faRepeat} />
            <div>
              <h3>Repetition</h3>
              <p>Repeated characters and groups of letters or numbers.</p>
            </div>
          </li>
        </ul>
      )}
    </section>
  );
}

export function Strength() {
  const notify = useNotify();
  const input = useRef<HTMLInputElement>(null);
  const checker = useRef<ReturnType<typeof createChecker> | null>(null);
  const [reading, setReading] = useState<Reading>("empty");
  const [revealed, setRevealed] = useState(false);
  const [reset, setReset] = useState(0);
  const focusAfterReset = useRef(false);

  const clear = useCallback((focus = false) => {
    checker.current?.stop();
    if (input.current) input.current.value = "";
    setReading("empty");
    setRevealed(false);
    focusAfterReset.current = focus;
    // A new control discards the old field's editing and undo history.
    setReset((n) => n + 1);
  }, []);

  const attach = useCallback((node: HTMLInputElement | null) => {
    if (!node) return;
    input.current = node;
    if (focusAfterReset.current) node.focus();
    focusAfterReset.current = false;
    return () => {
      node.value = "";
      input.current = null;
    };
  }, []);

  useEffect(() => {
    const session = createChecker(() => input.current, setReading);
    checker.current = session;
    const hide = () => {
      if (document.hidden) setRevealed(false);
    };
    // The browser can freeze the document as soon as pagehide returns.
    // Commit the masked replacement field and empty report before then.
    const leave = () => flushSync(() => clear());
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", hide);
      session.stop();
      checker.current = null;
    };
  }, [clear]);

  return (
    <div className="shell page checker">
      <p className="overline">
        <span className="short-rule" />
        ON-DEVICE ANALYSIS
      </p>
      <h1>Strength checker</h1>
      <p className="page-intro" id="checker-intro">
        Try a made-up password to see how easy it might be to guess.
      </p>
      <div className="checker-grid" data-sensitive="">
        <div className="panel checker-panel">
          <div className="checker-label">
            <label htmlFor="check-input">Sample password</label>
            <button
              className="quiet-btn"
              onClick={() => {
                clear(true);
                notify("checker");
              }}
            >
              <Icon icon={faTrashCan} /> Clear
            </button>
          </div>
          <div className="checker-field">
            <input
              key={reset}
              id="check-input"
              ref={attach}
              type={revealed ? "text" : "password"}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              aria-describedby={
                reading === "long" || reading === "unavailable"
                  ? "check-error"
                  : "checker-intro"
              }
              aria-invalid={reading === "long"}
              placeholder="Enter a sample"
              onInput={(e) => {
                if (!e.currentTarget.value) setRevealed(false);
                checker.current?.change(
                  (e.nativeEvent as InputEvent).isComposing,
                );
              }}
              onCompositionEnd={() => checker.current?.change()}
            />
            <button
              aria-label={revealed ? "Hide password" : "Show password"}
              onClick={() => setRevealed(!revealed)}
            >
              <Icon icon={revealed ? faEyeSlash : faEye} />
              {revealed ? "Hide" : "Show"}
            </button>
          </div>
          {reading === "long" && (
            <p className="checker-error" id="check-error" role="alert">
              Shorten the sample to {maxUnits} UTF-16 units or fewer. Some
              characters count as two units. No part was scored.
            </p>
          )}
          {reading === "unavailable" && (
            <p className="checker-error" id="check-error" role="alert">
              Local analysis could not run.{" "}
              <button
                className="quiet-btn"
                onClick={() => checker.current?.change()}
              >
                Retry
              </button>
            </p>
          )}
          <Meter reading={reading} />
          <p className="check-privacy">
            <Icon icon={faLock} />
            AegisKey checks your entry on this device and never saves or sends
            it.
          </p>
        </div>
        <Report result={typeof reading === "string" ? null : reading} />
      </div>
      <section className="read-section">
        <h2>How to read your estimate</h2>
        <p>
          The six levels run from Very Weak to Very Strong. The checker
          estimates how many guesses a pattern might take. It can miss words
          outside English and cannot tell whether a password has been leaked or
          reused. <a href={hrefFor("/security")}>How the checker works</a>
        </p>
      </section>
    </div>
  );
}
