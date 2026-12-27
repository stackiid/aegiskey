import { hrefFor } from "../app/links";
import { Article } from "../components/Article";
export function Security() {
  return (
    <Article
      title="Security methodology"
      intro="The generators use local randomness. The checker estimates how predictable an entry looks."
    >
      <h2>Counting independent choices</h2>
      <p>
        For L independently selected positions, each with N equally likely
        choices, the possible outputs number N<sup>L</sup>. This gives L × log
        <sub>2</sub>(N) bits. A fixed separator contributes zero additional
        choices. Required groups, unequal weights and restrictions on repetition
        need different models.
      </p>
      <h2>Random generation</h2>
      <p>
        All four generators require a secure context and Web Crypto. The sampler
        rejects values outside an evenly divisible range before selecting an
        index. If secure randomness is unavailable, generation stops.
      </p>
      <p>
        A required character group reserves a draw. We shuffle the remaining
        positions after reserving any capital initial. For constrained passwords
        the display uses min-entropy, which depends on the most likely output.
        PIN estimates account for the selected repeat rules.
      </p>
      <p>
        The passphrase generator uses the built-in list by default. With repeats
        disabled each draw has one fewer choice. Estimates ignore the position
        of random additions and are withheld for joined words with ambiguous
        boundaries. An optional online refresh in the hosted version filters the
        provider's vocabulary against the approved list. All final selections
        happen locally.
      </p>
      <h2>How the checker works</h2>
      <p>
        The <a href={hrefFor("/strength-checker")}>strength checker</a> uses
        zxcvbn-ts with common and English dictionaries. It looks for shortcuts
        such as familiar words, dates and repetition. AegisKey maps the
        estimated number of guesses to six levels. The character types are
        descriptive and earn no points by themselves.
      </p>
      <p>
        A high estimate can miss personal details, unfamiliar languages and
        reused passwords. The checker does no breach lookup. An entry alone
        cannot tell us how it was chosen or how long it would take to guess.
      </p>
      <h2>Keeping secrets local</h2>
      <p>
        Try a made-up sample. Clear removes the field and its report and stops
        the analysis worker. A browser cannot guarantee erasure of JavaScript
        strings, control clipboard history or prevent screen capture.
      </p>
      <h2>Account protection</h2>
      <p>
        Use a unique password for each service and enable multifactor
        authentication when available. Password-manager storage, device security
        and a site's authentication controls each affect the outcome.
      </p>
      <p>
        Read more about{" "}
        <a
          href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues"
          rel="noreferrer"
        >
          Web Crypto random values
        </a>{" "}
        and{" "}
        <a
          href="https://pages.nist.gov/800-63-4/sp800-63b.html"
          rel="noreferrer"
        >
          NIST SP 800-63B-4
        </a>
        .
      </p>
    </Article>
  );
}
