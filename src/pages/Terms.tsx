import license from "../../LICENSE?raw";
import { hrefFor } from "../app/links";
import { Article } from "../components/Article";
export function Terms() {
  return (
    <Article
      title="Terms and conditions"
      intro="These terms cover the generators, the strength checker and support. Updated 13 December 2026."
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
      <p>
        Only use the toolkit for accounts and systems you are permitted to
        manage. Do not submit abusive content, spam or other people's personal
        details. Do not rely on the toolkit as a password vault. We cannot
        recover results once you clear them or leave the page.
      </p>
      <h2>Third-party services</h2>
      <p>
        Online vocabulary refresh and support are optional. When available, they
        use Random Word API and Formspree. Optional page counts use Plausible
        only with your permission. These providers have their own practices and
        service limits.
      </p>
      <h2>Availability and licensing</h2>
      <p>
        The tools and wordlists may change. The built-in list works when the
        vocabulary service is unavailable. We cannot guarantee continuous
        availability or that a service will accept a particular result.
      </p>
      <p>
        AegisKey is open source. The MIT License covers its original code and
        documentation. Bundled fonts, icons, word lists and packages retain
        their respective licenses. These site terms do not limit your rights
        under the software licenses or applicable law.
      </p>
      <details className="project-license">
        <summary>Read the MIT License</summary>
        <div>{license.trim()}</div>
      </details>
      <h2>Contact support</h2>
      <p>
        Use the <a href={hrefFor("/contact")}>support form</a> for genuine
        questions or feedback. Include only the information needed to explain
        the issue. Our <a href={hrefFor("/privacy-policy")}>privacy policy</a>{" "}
        describes how submissions are handled.
      </p>
    </Article>
  );
}
