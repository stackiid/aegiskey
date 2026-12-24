import type { ReactNode } from "react";

export function Article({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <article className="shell page article">
      <p className="overline">AEGISKEY GUIDE</p>
      <h1>{title}</h1>
      <p className="page-intro">{intro}</p>
      <div className="article-body">{children}</div>
    </article>
  );
}
