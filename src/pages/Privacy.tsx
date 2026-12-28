import { supportEmail } from "../app/contactDetails";
import { analyticsAvailable } from "../features/analytics";
import { hrefFor } from "../app/links";
import { Article } from "../components/Article";
export function Privacy() {
  return (
    <Article
      title="Privacy policy"
      intro="The generators and strength checker process your choices on this device."
    >
      <h2>Cookies and preferences</h2>
      <p>
        AegisKey sets no cookies. Your browser keeps your privacy choice in
        local storage. If you select Remember theme, it also saves your light or
        dark preference. Essential only removes the saved theme. These settings
        last until you change them or clear site data. When storage is blocked,
        choices work for the current tab.
      </p>
      <p>
        Use Privacy choices in the footer to review or change these settings.
        Declining optional features leaves all four generators and the strength
        checker available.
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
        When served by GitHub Pages, GitHub logs IP addresses for security. Its{" "}
        <a
          href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages"
          rel="noreferrer"
        >
          hosting documentation
        </a>{" "}
        explains this processing. Following a reference link opens an external
        site.
      </p>
      <h2>Optional analytics</h2>
      <p>
        {analyticsAvailable
          ? "The site offers optional page counts."
          : "Page counting is disabled on this copy."}{" "}
        When configured and explicitly allowed, Plausible receives a public page
        address and normal network information. Its service uses the IP address
        and browser details to distinguish visits. AegisKey excludes query
        strings, fragments, referrers, form data, clipboard contents, generator
        options and results. We respect Do Not Track and Global Privacy Control
        signals.
      </p>
      <p>
        Withdrawing permission stops future reports. It cannot remove counts
        already recorded. See{" "}
        <a href="https://plausible.io/data-policy" rel="noreferrer">
          Plausible’s data policy
        </a>{" "}
        for how the service processes visits.
      </p>
      <h2>Optional vocabulary refresh</h2>
      <p>
        The downloadable HTML uses only its built-in wordlist. On the hosted
        site, choosing online refresh and generating a phrase may request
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
        entries. Never include credentials in a message. The form sends your
        reply preference along with your request. The operator and provider may
        retain copies for support and abuse prevention. Contact the operator for
        retention details and deletion requests.
      </p>
      <p>
        The offline file and unconfigured sites offer draft review only. Copy
        draft writes to your clipboard. Leaving this page or refreshing clears
        the form. Clearing the form cannot recall a submitted message or
        clipboard copy.
      </p>
      <h2>Questions and changes</h2>
      <p>
        Last updated 13 December 2026. For questions about a submitted message,
        including how long it is kept or how to request deletion, choose Privacy
        and security on the <a href={hrefFor("/contact")}>contact page</a> or
        email <a href={`mailto:${supportEmail}`}>{supportEmail}</a>. Direct
        email opens your mail app and goes through your email provider. Leave
        out passwords and PINs.
      </p>
    </Article>
  );
}
