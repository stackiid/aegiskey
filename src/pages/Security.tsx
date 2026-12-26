import { Article } from "../components/Article";
export function Security() {
  return (
    <Article
      title="Security methodology"
      intro="The planner counts possibilities. The checker estimates how predictable an entry looks."
    >
      <h2>Counting independent choices</h2>
      <p>
        For L independently selected positions, each with N equally likely
        choices, the possible outputs number N<sup>L</sup>. The planner reports
        L × log<sub>2</sub>(N) bits. A fixed separator contributes zero
        additional choices. Required groups, unequal weights and restrictions on
        repetition need different models.
      </p>
      <h2>Random generation</h2>
      <p>
        The planned generator will require a secure context and Web Crypto. An
        unbiased bounded sampler must reject out-of-range samples before mapping
        into an alphabet. Generation will stop if secure randomness is
        unavailable.
      </p>
      <h2>How the checker works</h2>
      <p>
        The <a href="#/strength-checker">strength checker</a> uses zxcvbn-ts
        with common and English dictionaries. It looks for shortcuts such as
        familiar words, dates and repetition. AegisKey maps the estimated number
        of guesses to six levels. The character types are descriptive and earn
        no points by themselves.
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
        References:{" "}
        <a
          href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues"
          rel="noreferrer"
        >
          Web Crypto random values
        </a>{" "}
        and{" "}
        <a
          href="https://csrc.nist.gov/pubs/sp/800/63/b/4/final"
          rel="noreferrer"
        >
          NIST SP 800-63B-4
        </a>
        .
      </p>
    </Article>
  );
}
