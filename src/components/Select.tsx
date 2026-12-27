import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { faCheck, faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { Icon } from "./Icon";

type Option = readonly [string, string];
type Props = {
  id?: string;
  label: string;
  options: readonly Option[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  variant?: "quantity" | "extra";
  required?: boolean;
  errorId?: string | undefined;
};

// Select-only combobox. Keep focus on the button so a listbox can sit outside
// scrolling and animated ancestors while remaining keyboard accessible.
export function Select({
  id,
  label,
  options,
  value,
  onChange,
  disabled,
  variant,
  required,
  errorId,
}: Props) {
  const uid = useId();
  const listId = uid + "-list";
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const search = useRef({ text: "", at: 0 });
  const chosen = options.findIndex(([key]) => key === value);
  const [cursor, setCursor] = useState<number | null>(null);
  const open = cursor !== null && !disabled;
  const selected = options[chosen];
  const last = options.length - 1;
  const close = useCallback(() => {
    setCursor(null);
    search.current.text = "";
  }, []);
  function commit(i: number) {
    const item = options[i];
    close();
    if (item && item[0] !== value) onChange(item[0]);
  }
  useLayoutEffect(() => {
    const control = trigger.current,
      menu = list.current;
    if (!open || !control || !menu) return;
    function position() {
      if (!menu || !control) return;
      const rect = control.getBoundingClientRect();
      const top =
        document.querySelector(".header")?.getBoundingClientRect().bottom ?? 0;
      const viewport = window.visualViewport;
      const bottom =
        (viewport?.height ?? window.innerHeight) + (viewport?.offsetTop ?? 0);
      const available =
        document.documentElement.clientWidth || window.innerWidth;
      const width = Math.min(
        available - 24,
        Math.max(rect.width, variant === "quantity" ? 105 : 164),
      );
      const left = Math.max(
        12,
        Math.min(
          available - width - 12,
          variant === "quantity" ? rect.right - width : rect.left,
        ),
      );
      menu.style.width = width + "px";
      menu.style.left = left + "px";
      const below = bottom - rect.bottom - 16,
        above = rect.top - top - 16;
      const flip =
        below < Math.min(menu.scrollHeight + 2, 264) && above > below;
      menu.style.maxHeight =
        Math.max(52, Math.min(264, flip ? above : below)) + "px";
      menu.style.top =
        (flip ? rect.top - 6 - menu.offsetHeight : rect.bottom + 6) + "px";
      if (rect.height && (rect.bottom <= top || rect.top >= bottom)) close();
    }
    function away(event: Event) {
      if (
        event.target instanceof Node &&
        !control?.contains(event.target) &&
        !menu?.contains(event.target)
      )
        close();
    }
    position();
    const initial = menu.children[chosen];
    if (initial instanceof HTMLElement)
      menu.scrollTop = Math.max(
        0,
        initial.offsetTop - (menu.clientHeight - initial.offsetHeight) / 2,
      );
    const resize =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(position)
        : null;
    resize?.observe(control);
    document.addEventListener("pointerdown", away, true);
    document.addEventListener("focusin", away, true);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position);
    window.visualViewport?.addEventListener("resize", position);
    window.addEventListener("blur", close);
    return () => {
      resize?.disconnect();
      document.removeEventListener("pointerdown", away, true);
      document.removeEventListener("focusin", away, true);
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position);
      window.visualViewport?.removeEventListener("resize", position);
      window.removeEventListener("blur", close);
    };
  }, [open, variant, close, chosen]);
  useLayoutEffect(() => {
    const menu = list.current;
    if (!menu || cursor === null) return;
    const item = menu.children[cursor];
    if (!(item instanceof HTMLElement)) return;
    const top = item.offsetTop - 5,
      bottom = item.offsetTop + item.offsetHeight + 5;
    if (top < menu.scrollTop) menu.scrollTop = top;
    else if (bottom > menu.scrollTop + menu.clientHeight)
      menu.scrollTop = bottom - menu.clientHeight;
  }, [cursor]);
  function keydown(e: KeyboardEvent<HTMLButtonElement>) {
    const n = cursor ?? Math.max(0, chosen);
    if (e.ctrlKey || e.metaKey) return;
    switch (e.key) {
      case "Tab":
        if (open) commit(n);
        return;
      case "Escape":
        if (!open) return;
        close();
        break;
      case "Enter":
      case " ":
        if (open) commit(n);
        else setCursor(n);
        break;
      case "Home":
        setCursor(0);
        break;
      case "End":
        setCursor(last);
        break;
      case "PageDown":
        setCursor(Math.min(last, n + 5));
        break;
      case "PageUp":
        setCursor(Math.max(0, n - 5));
        break;
      case "ArrowDown":
        setCursor(open ? Math.min(last, n + 1) : n);
        break;
      case "ArrowUp":
        if (open && e.altKey) commit(n);
        else setCursor(open ? Math.max(0, n - 1) : n);
        break;
      default: {
        if (e.key.length !== 1 || e.altKey) return;
        const now = Date.now();
        const prefix = now - search.current.at < 650 ? search.current.text : "";
        const char = e.key.toLowerCase();
        let query = prefix + char;
        let index = options.findIndex(([, text]) =>
          text.toLowerCase().startsWith(query),
        );
        if (index < 0) {
          query = char;
          for (let j = 1; j <= options.length; j++) {
            const i = (n + j) % options.length;
            if (options[i]?.[1].toLowerCase().startsWith(char)) {
              index = i;
              break;
            }
          }
        }
        search.current = { text: query, at: now };
        if (index >= 0) setCursor(index);
      }
    }
    e.preventDefault();
  }
  return (
    <>
      <button
        ref={trigger}
        id={id ?? uid}
        role="combobox"
        type="button"
        aria-label={label}
        aria-required={required}
        aria-controls={open ? listId : undefined}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-invalid={errorId ? true : undefined}
        aria-describedby={errorId}
        aria-activedescendant={open ? listId + "-" + cursor : undefined}
        disabled={disabled}
        onKeyDown={keydown}
        className={"choice " + (variant ?? "")}
        data-value={value}
        onClick={(e) => {
          e.currentTarget.focus({ preventScroll: true });
          if (open) close();
          else setCursor(Math.max(0, chosen));
        }}
      >
        <span>{selected?.[1] ?? "Select a topic"}</span>
        <Icon icon={faChevronDown} />
      </button>
      {open &&
        createPortal(
          <div
            ref={list}
            id={listId}
            role="listbox"
            aria-label={label}
            className={"choices " + (variant ?? "")}
            onMouseDown={(e) => e.preventDefault()}
          >
            {options.map(([key, text], i) => (
              <div
                key={key}
                id={listId + "-" + i}
                role="option"
                data-value={key}
                aria-selected={i === chosen}
                data-active={i === cursor ? "true" : undefined}
                onClick={() => {
                  commit(i);
                  trigger.current?.focus({ preventScroll: true });
                }}
              >
                <span>{text}</span>
                {i === chosen && <Icon icon={faCheck} />}
              </div>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
