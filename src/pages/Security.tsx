import { Article } from "../components/Article";
export function Security() {
  return (
    <Article
      title="Security methodology"
      intro="A search-space calculation is only as good as its assumptions."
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
      <h2>Keeping secrets local</h2>
      <p>
        This build accepts lengths and pool sizes. It never asks for an existing
        password. Future secret-handling controls must keep values in temporary
        memory and copy only on request. A browser cannot guarantee erasure of
        JavaScript strings, control clipboard history or prevent screen capture.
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
