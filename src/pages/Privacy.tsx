import { Article } from "../components/Article";
export function Privacy() {
  return (
    <Article
      title="Privacy policy"
      intro="The generators and strength checker process your choices on this device."
    >
      <h2>Browser preferences</h2>
      <p>
        Local Storage may hold <code>aegiskey:theme:v1</code> for light or dark
        mode and <code>aegiskey:notice-ack:v1</code> for the privacy notice.
        Removing the site's browser data resets both. If storage is unavailable,
        the current tab still works.
      </p>
      <h2>Generated results</h2>
      <p>
        Passwords, PINs and phrases are created in this browser. The app keeps
        only the current batch. Clear, changing settings, leaving the generator
        or reloading discards it. Copy writes to the system clipboard only when
        requested. Confirming Save .txt creates a readable, unencrypted file.
        Clear cannot undo either action.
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
        The host may receive your IP address and ordinary request metadata.
        AegisKey uses no tracking or analytics. Following a reference link opens
        an external site.
      </p>
      <h2>Optional vocabulary refresh</h2>
      <p>
        The downloadable HTML uses only its built-in wordlist. On the hosted
        version, choosing online refresh and generating a phrase may request
        vocabulary from random-word-api.herokuapp.com. The provider receives
        ordinary network metadata. The request contains no settings, password,
        phrase or checker input. The local list is used if the refresh fails.
      </p>
      <h2>Contact</h2>
      <p>
        When delivery is enabled, Send message submits your name, email, topic,
        subject, message and reply preference to Formspree for the site
        operator. Formspree may also receive network metadata. See{" "}
        <a href="https://formspree.io/legal/privacy-policy/" rel="noreferrer">
          Formspree’s privacy policy
        </a>{" "}
        for details. The form does not attach generated results or checker
        entries. Never include credentials in a message.
      </p>
      <p>
        The offline file and unconfigured sites offer draft review only. Copy
        draft writes to your clipboard. Leaving this page or refreshing clears
        the form. Clearing the form cannot recall a submitted message or
        clipboard copy.
      </p>
      <h2>Questions and changes</h2>
      <p>
        Last updated 12 December 2026. For questions about a submitted message,
        including how long it is kept or how to request deletion, choose Privacy
        and security on the <a href="#/contact">contact page</a>.
      </p>
    </Article>
  );
}
