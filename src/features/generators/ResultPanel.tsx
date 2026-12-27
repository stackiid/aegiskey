import { useNotify } from "../../components/Notifications";
import { Select } from "../../components/Select";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  faArrowRotateRight,
  faCheck,
  faCopy,
  faDownload,
  faEye,
  faEyeSlash,
  faLock,
  faShuffle,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import { Icon } from "../../components/Icon";
import { secureSource } from "../../core/crypto/random";

export type Generated = { value: string; detail: string; note?: string };
type Props = {
  noun: "password" | "PIN" | "passphrase";
  settings: object | number;
  problem?: string;
  compact?: boolean;
  generate: (signal: AbortSignal) => Generated | Promise<Generated>;
};
const maxBatch = 20;
function ready() {
  try {
    secureSource();
    return true;
  } catch {
    return false;
  }
}

export function ResultPanel(props: Props) {
  const [count, setCount] = useState(1);
  const [version, setVersion] = useState({ settings: props.settings, id: 0 });
  if (version.settings !== props.settings)
    setVersion({ settings: props.settings, id: version.id + 1 });
  // Remount only the private session. Never put settings or values in a DOM key.
  return (
    <Session key={version.id} {...props} count={count} setCount={setCount} />
  );
}

function Session({
  noun,
  problem,
  compact = false,
  generate,
  count,
  setCount,
}: Props & { count: number; setCount: (value: number) => void }) {
  const [items, setItems] = useState<Generated[]>([]);
  const [visible, setVisible] = useState(false);
  const notify = useNotify();
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [copied, setCopied] = useState<number | null>(null);
  const action = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const active = useRef<AbortController | null>(null);
  const copyId = useRef(0);
  const noticeId = useId();
  const reason =
    problem ||
    (!ready()
      ? "Secure randomness is unavailable. Open the downloaded HTML in a modern browser or use HTTPS or localhost."
      : "");
  const cancel = useCallback(() => {
    active.current?.abort();
    active.current = null;
    copyId.current++;
    if (dialog.current?.open) dialog.current.close();
  }, []);
  const clear = useCallback(() => {
    cancel();
    setItems([]);
    setVisible(false);
    setPending(false);
    setCopied(null);
    setFeedback("");
  }, [cancel]);

  // An edited configuration invalidates the entire batch, including pending work.
  useLayoutEffect(() => cancel, [cancel]);
  useEffect(() => {
    const hide = () => {
      if (document.hidden) setVisible(false);
    };
    window.addEventListener("pagehide", clear);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("pagehide", clear);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [clear]);
  useEffect(() => {
    if (copied === null) return;
    const timer = window.setTimeout(() => {
      setCopied(null);
      setFeedback("");
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function run() {
    if (
      pending ||
      reason ||
      !Number.isInteger(count) ||
      count < 1 ||
      count > maxBatch
    )
      return;
    clear();
    const job = new AbortController();
    active.current = job;
    setPending(true);
    const batch: Generated[] = [];
    try {
      secureSource();
      for (let i = 0; i < count; i++) {
        const next = await generate(job.signal);
        if (job.signal.aborted) return;
        if (!next.value) throw new Error("Empty result.");
        batch.push(next);
      }
      setItems(batch);
      setFeedback(
        count > 1 ? `${count} results generated.` : "Generated on this device.",
      );
    } catch {
      if (!job.signal.aborted) {
        notify("failed");
        setFeedback(
          "Generation failed. No results were kept. Check your settings and try again.",
        );
      }
    } finally {
      if (active.current === job) {
        active.current = null;
        setPending(false);
      }
    }
  }
  async function copy(index = -1) {
    const id = ++copyId.current;
    setCopied(null);
    try {
      const text =
        index < 0
          ? items.map((item) => item.value).join("\n")
          : items[index]?.value;
      if (!text) return;
      await navigator.clipboard.writeText(text);
      if (id === copyId.current) {
        notify("copied");
        setCopied(index);
        setFeedback("Copied to clipboard.");
      }
    } catch {
      if (id === copyId.current) {
        notify("copyError");
        setFeedback(
          "Clipboard unavailable. Select Show and copy the text manually.",
        );
      }
    }
  }
  function save() {
    dialog.current?.close();
    if (!items.length) return;
    try {
      const file = new Blob([items.map((item) => item.value).join("\n")], {
        type: "text/plain;charset=utf-8",
      });
      const url = URL.createObjectURL(file);
      try {
        const link = document.createElement("a");
        link.href = url;
        link.download = "AegisKey-results.txt";
        link.click();
        notify("saved");
      } finally {
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch {
      notify("saveError");
      setFeedback("Download unavailable. Use Copy instead.");
    }
  }
  const has = items.length > 0;
  const many = items.length > 1;
  const title = count === 1 ? noun : `${count} ${noun}s`;
  return (
    <section
      className={compact ? "output quick-output" : "output"}
      aria-label={`Generate a ${noun}`}
      data-sensitive=""
    >
      {!compact && (
        <div className="output-heading">
          <h2>
            Your {noun}
            {count > 1 ? "s" : ""}
          </h2>
          <label>
            Quantity{" "}
            <Select
              label={`Number of ${noun}s`}
              variant="quantity"
              options={Array.from({ length: maxBatch }, (_, i) => [
                String(i + 1),
                String(i + 1),
              ])}
              value={String(count)}
              onChange={(value) => {
                clear();
                setCount(Number(value));
              }}
            />
          </label>
        </div>
      )}
      {has ? (
        <ol className="output-list" aria-label="Generated results">
          {items.map((item, i) => (
            <li key={i}>
              <div className="result-content">
                {visible ? (
                  <bdi className="secret" dir="ltr">
                    {item.value}
                  </bdi>
                ) : (
                  <span
                    className="output-mask"
                    role="img"
                    aria-label="Hidden result"
                  >
                    <Icon icon={faLock} />
                    <span aria-hidden="true">•••• •••• ••••</span>
                  </span>
                )}
                <small>
                  {many ? `${i + 1}. ` : ""}
                  {item.detail}
                </small>
              </div>
              {many && (
                <button
                  className="single-copy"
                  aria-label={`Copy result ${i + 1}`}
                  onClick={() => void copy(i)}
                >
                  <Icon icon={copied === i ? faCheck : faCopy} />
                </button>
              )}
            </li>
          ))}
        </ol>
      ) : (
        !compact && (
          <div className="output-empty">
            <Icon icon={faLock} />
            <span>
              {pending
                ? "Preparing your results…"
                : "Results appear here, hidden by default."}
            </span>
          </div>
        )
      )}
      {has && (
        <div className="output-tools">
          <button onClick={() => setVisible(!visible)}>
            <Icon icon={visible ? faEyeSlash : faEye} />
            {visible ? "Hide" : "Show"}
            {many ? " all" : ""}
          </button>
          <button onClick={() => void copy()}>
            <Icon icon={copied === -1 ? faCheck : faCopy} />
            {copied === -1 ? "Copied" : many ? "Copy all" : "Copy"}
          </button>
          {!compact && (
            <button onClick={() => dialog.current?.showModal()}>
              <Icon icon={faDownload} />
              Save .txt
            </button>
          )}
          <button
            onClick={() => {
              clear();
              notify("cleared");
              action.current?.focus();
            }}
          >
            <Icon icon={faTrashCan} />
            Clear
          </button>
        </div>
      )}
      {pending ? (
        <button
          className="generate-btn"
          onClick={() => {
            clear();
            notify("canceled");
            setFeedback("Generation canceled.");
          }}
        >
          Cancel generation
        </button>
      ) : (
        <button
          className="generate-btn"
          ref={action}
          onClick={() => void run()}
          disabled={!!reason}
          aria-describedby={reason ? noticeId : undefined}
        >
          <Icon icon={has ? faArrowRotateRight : faShuffle} />
          {has ? "Generate again" : `Generate ${title}`}
        </button>
      )}
      <div
        className="output-notice"
        id={noticeId}
        role="status"
        aria-atomic="true"
      >
        {reason || (pending ? "Generating…" : feedback)}
      </div>
      {[...new Set(items.map((item) => item.note))].map(
        (note) =>
          note && (
            <p className="source-note" key={note}>
              {note}
            </p>
          ),
      )}
      {!compact && (
        <dialog ref={dialog} aria-label="Save unencrypted results">
          <h2>Save unencrypted results?</h2>
          <p>
            Anyone with access to the file can read all {items.length}{" "}
            {items.length === 1 ? "result" : "results"}. Clear cannot remove the
            downloaded file.
          </p>
          <div className="download-actions">
            <button
              className="quiet-btn"
              onClick={() => dialog.current?.close()}
            >
              Cancel
            </button>
            <button className="action-link" onClick={save}>
              Save unencrypted file
            </button>
          </div>
        </dialog>
      )}
    </section>
  );
}
