import { hrefFor } from "../app/links";
import { Children, isValidElement, useRef, type ReactNode } from "react";
import { faListUl, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { Icon } from "./Icon";
export function Article({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  const text = useRef<HTMLDivElement>(null);
  const headings = Children.toArray(children).flatMap((child) =>
    isValidElement<{ children: ReactNode }>(child) && child.type === "h2"
      ? [child.props.children]
      : [],
  );
  function jump(i: number) {
    const heading = text.current?.querySelectorAll("h2")[i];
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({
      block: "start",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <article className="shell page article">
      <p className="overline">
        <span className="short-rule" />
        AEGISKEY GUIDE
      </p>
      <h1>{title}</h1>
      <p className="page-intro">{intro}</p>
      <div className="article-layout">
        {headings.length >= 3 && (
          <nav aria-label="On this page" className="article-index">
            <h2>
              <Icon icon={faListUl} />
              On this page
            </h2>
            {headings.map((label, i) => (
              <button key={i} type="button" onClick={() => jump(i)}>
                {label}
              </button>
            ))}
            <a href={hrefFor("/contact")}>
              Contact support
              <Icon icon={faArrowRight} />
            </a>
          </nav>
        )}
        <div ref={text} className="article-body">
          {children}
        </div>
      </div>
    </article>
  );
}
