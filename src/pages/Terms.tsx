import { Article } from "../components/Article";
export function Terms() {
  return (
    <Article
      title="Terms of use"
      intro="Development preview dated 12 December 2026."
    >
      <h2>Intended use</h2>
      <p>
        The generators create local results and estimate their randomness under
        the displayed assumptions. The strength checker estimates guessability
        using common patterns. These estimates cannot predict account compromise
        or guarantee protection.
      </p>
      <h2>Your responsibilities</h2>
      <p>
        Check each service's password rules and handle your credentials
        carefully. Downloads contain plain text. Keep existing passwords out of
        support messages and other public channels.
      </p>
      <h2>Availability and licensing</h2>
      <p>
        Features and availability may change during development. Bundled fonts,
        icons and packages retain their respective licenses. The owner has not
        yet selected a license for original project code. Operator details,
        formal limitations of liability and jurisdiction-specific terms require
        owner and legal review before public release.
      </p>
    </Article>
  );
}
