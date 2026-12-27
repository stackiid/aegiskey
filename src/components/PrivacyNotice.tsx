import { useEffect, useRef, useState } from "react";
import { faShieldHalved, faXmark } from "@fortawesome/free-solid-svg-icons";
import { Icon } from "./Icon";
import { hrefFor } from "../app/links";
import {
  acknowledge,
  savedChoice,
  onChoiceChange,
  type Choice,
  type Theme,
} from "../features/preferences";
import {
  analyticsAvailable,
  optedOut,
  reportVisit,
} from "../features/analytics";
const essential = { remember: false, analytics: false };
export function PrivacyNotice({
  theme,
  path,
  manage,
  done,
}: {
  theme: Theme;
  path: string;
  manage: boolean;
  done: () => void;
}) {
  const [active, setActive] = useState(savedChoice);
  const [editing, setDraft] = useState<Choice | null>(null);
  const draft = editing ?? active ?? essential;
  const dlg = useRef<HTMLDialogElement>(null);
  const canMeasure = analyticsAvailable && !optedOut();
  useEffect(() => onChoiceChange(setActive), []);
  useEffect(
    () => reportVisit(path, !!active?.analytics),
    [active?.analytics, path],
  );
  useEffect(() => {
    if (manage) dlg.current?.showModal();
  }, [manage]);
  function apply(next: Choice) {
    const choice = {
      remember: next.remember,
      analytics: next.analytics && canMeasure,
    };
    acknowledge(choice, theme);
    setActive(choice);
    if (dlg.current?.open) dlg.current.close();
  }
  return (
    <>
      {!active && (
        <aside className="notice-wrap" aria-label="Cookie and privacy choices">
          <div className="shell notice">
            <Icon icon={faShieldHalved} />
            <div>
              <strong>Cookie-free by design</strong>
              <p>
                Passwords and checks stay on your device. We save your choice in
                local storage.{" "}
                {canMeasure
                  ? "Allow optional Plausible page counts in settings. "
                  : "We can also remember your theme. "}
                <a href={hrefFor("/privacy-policy")}>Privacy details</a>
              </p>
            </div>
            <section className="notice-actions" aria-label="Privacy options">
              <button className="quiet-btn" onClick={() => apply(essential)}>
                Essential only
              </button>
              <button
                className="quiet-btn"
                onClick={() => apply({ remember: true, analytics: false })}
              >
                Remember theme
              </button>
              {canMeasure && (
                <button
                  className="quiet-btn"
                  onClick={() => dlg.current?.showModal()}
                >
                  Settings
                </button>
              )}
            </section>
          </div>
        </aside>
      )}
      <dialog
        className="privacy-dialog"
        ref={dlg}
        aria-labelledby="privacy-title"
        onClose={() => {
          setDraft(null);
          done();
        }}
      >
        <div className="dialog-head">
          <h2 id="privacy-title">Privacy choices</h2>
          <button
            className="icon-btn"
            aria-label="Close privacy choices"
            onClick={() => dlg.current?.close()}
          >
            <Icon icon={faXmark} />
          </button>
        </div>
        <p>
          AegisKey uses no cookies. This browser can keep your choice in local
          storage. Passwords and strength checks stay on this device.
        </p>
        <label className="check">
          <input
            type="checkbox"
            checked={draft.remember}
            onChange={(e) =>
              setDraft({ ...draft, remember: e.currentTarget.checked })
            }
          />
          Remember my theme
        </label>
        {canMeasure ? (
          <>
            <label className="check">
              <input
                type="checkbox"
                checked={draft.analytics}
                onChange={(e) =>
                  setDraft({ ...draft, analytics: e.currentTarget.checked })
                }
              />
              Allow Plausible page counts
            </label>
            <p>
              Plausible receives the public page address and network information
              to count visits. It never receives entries, results or form data.
              You can turn this off here at any time.
            </p>
          </>
        ) : (
          <p>
            {analyticsAvailable
              ? "Your browser’s privacy signal blocks optional analytics."
              : "Optional analytics are off on this site."}
          </p>
        )}
        <div className="notice-actions">
          <button className="quiet-btn" onClick={() => apply(essential)}>
            Essential only
          </button>
          <button className="quiet-btn" onClick={() => apply(draft)}>
            Save choices
          </button>
        </div>
      </dialog>
    </>
  );
}
