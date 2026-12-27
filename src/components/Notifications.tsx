import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  faCircleCheck,
  faCircleExclamation,
  faCircleInfo,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { Icon } from "./Icon";

// Only fixed strings are eligible. Never display a result or a contact field here.
const messages = {
  copied: ["success", "Copied to clipboard"],
  copyError: ["error", "Couldn’t copy. Check clipboard access."],
  cleared: ["info", "Results cleared"],
  checker: ["info", "Sample and report cleared"],
  saved: ["success", "Text download requested"],
  saveError: ["error", "Download unavailable"],
  failed: ["error", "Couldn’t generate results"],
  canceled: ["info", "Generation canceled"],
  sent: ["success", "Message submitted"],
  deliveryError: ["error", "Couldn’t confirm delivery"],
  draft: ["success", "Draft copied"],
};
type Key = keyof typeof messages;
const Notifications = createContext<(key: Key) => void>(() => {});
export function useNotify() {
  return useContext(Notifications);
}
export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<{ key: Key } | null>(null);
  const [paused, pause] = useState(false);
  const notify = useCallback((key: Key) => {
    setNotice({ key });
    pause(false);
  }, []);
  useEffect(() => {
    if (!notice || paused) return;
    const timer = window.setTimeout(() => setNotice(null), 5500);
    return () => window.clearTimeout(timer);
  }, [notice, paused]);
  const [tone, text] = notice ? messages[notice.key] : [];
  return (
    <Notifications.Provider value={notify}>
      {children}
      <div className="toast-region" aria-live="polite" aria-atomic="true">
        {notice && (
          <div
            className={"flash " + tone}
            key={notice.key}
            onMouseEnter={() => pause(true)}
            onMouseLeave={() => pause(false)}
            onFocus={() => pause(true)}
            onBlur={() => pause(false)}
          >
            <Icon
              icon={
                tone === "success"
                  ? faCircleCheck
                  : tone === "error"
                    ? faCircleExclamation
                    : faCircleInfo
              }
            />
            <span>{text}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setNotice(null)}
            >
              <Icon icon={faXmark} />
            </button>
          </div>
        )}
      </div>
    </Notifications.Provider>
  );
}
