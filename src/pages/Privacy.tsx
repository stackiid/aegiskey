import { Article } from "../components/Article";
export function Privacy() {
  return (
    <Article
      title="Privacy policy"
      intro="The planner and strength checker process your choices on this device."
    >
      <h2>What this build stores</h2>
      <p>
        Local Storage may hold <code>aegiskey:theme:v1</code> for light or dark
        mode and <code>aegiskey:notice-ack:v1</code> for the privacy notice.
        Removing the site's browser data resets both. If storage is unavailable,
        the current tab still works.
      </p>
      <h2>Strength checks</h2>
      <p>
        The checker uses a temporary browser worker. AegisKey keeps no history
        and never transmits, saves or copies your entry or report. Clear or
        leave the checker to discard them. Browser extensions, autofill and
        screen recordings are outside the app's control.
      </p>
      <h2>Network activity</h2>
      <p>
        Your browser requests the application's pages, font and scripts from its
        host, including a static dictionary bundle when you open the checker.
        The host may receive your IP address and ordinary request metadata. The
        app sends no settings, uses no cookies or analytics, and makes no
        third-party requests. Following a reference link opens an external site.
      </p>
      <h2>Planned integrations</h2>
      <p>
        Password generation is designed to run locally. A future wordlist
        request may disclose network metadata to the vocabulary provider and
        must never contain a generated password. A configured contact form would
        send only the contact fields you submit to Formspree. Both integrations
        are inactive in this build.
      </p>
      <h2>Questions and changes</h2>
      <p>
        Version dated 12 December 2026. The operator, contact channel, retention
        terms and jurisdictional review must be established before a public
        rollout. See the <a href="#/contact">contact page</a> for current
        availability.
      </p>
    </Article>
  );
}
