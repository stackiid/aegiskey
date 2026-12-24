import { useId, useRef } from "react";
import type { ReactNode } from "react";
import { faCircleInfo, faXmark } from "@fortawesome/free-solid-svg-icons";
import { Icon } from "./Icon";
export function InfoDialog({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  return (
    <>
      <button
        className="icon-btn info-button"
        aria-label={title}
        onClick={() => ref.current?.showModal()}
      >
        <Icon icon={faCircleInfo} />
      </button>
      <dialog ref={ref} aria-labelledby={id}>
        <div className="dialog-head">
          <h2 id={id}>{title}</h2>
          <button
            className="icon-btn"
            aria-label="Close explanation"
            onClick={() => ref.current?.close()}
          >
            <Icon icon={faXmark} />
          </button>
        </div>
        {children}
      </dialog>
    </>
  );
}
