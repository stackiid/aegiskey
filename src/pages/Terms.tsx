import { Article } from "../components/Article";
export function Terms() {
  return (
    <Article
      title="Terms of use"
      intro="These terms cover the generators, the strength checker and support. Updated 12 December 2026."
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
        The online wordlist and contact delivery depend on third-party services.
        When they are unavailable, the built-in wordlist and local generators
        still work. Bundled fonts, icons and packages retain their respective
        licenses.
      </p>
      <h2>Contact support</h2>
      <p>
        Use the <a href="#/contact">support form</a> for genuine questions or
        feedback. Include only the information needed to explain the issue. Our{" "}
        <a href="#/privacy-policy">privacy policy</a> describes how submissions
        are handled.
      </p>
    </Article>
  );
}
