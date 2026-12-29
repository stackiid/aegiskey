import { tagline } from "../app/pages";
import { hrefFor } from "../app/links";
import {
  faArrowRight,
  faFingerprint,
  faLayerGroup,
  faGrip,
  faSliders,
  faShieldHalved,
  faLock,
  faMicrochip,
} from "@fortawesome/free-solid-svg-icons";
import { Icon } from "../components/Icon";
import { Explorer } from "../components/Explorer";
import { formats } from "../features/formats";
const symbols = [faFingerprint, faLayerGroup, faGrip, faSliders] as const;
export function FormatCards() {
  return (
    <div className="format-cards">
      {formats.map((f, i) => (
        <a
          href={hrefFor(`/generator/${f.id}`)}
          key={f.id}
          className={`format-card card-${f.id}`}
        >
          <span className="card-head">
            <span className="format-icon">
              <Icon icon={symbols[i] ?? faSliders} />
            </span>
            <Icon className="card-arrow" icon={faArrowRight} />
          </span>
          <h3>{f.name}</h3>
          <p>{f.description}</p>
        </a>
      ))}
    </div>
  );
}
export function Home() {
  return (
    <>
      <section className="shell hero">
        <div className="hero-copy">
          <p className="overline">
            <span className="short-rule" /> PASSWORD TOOLKIT
          </p>
          <h1>
            <span>{tagline[0]}</span> <em>{tagline[1]}</em>
          </h1>
          <p className="lede">
            Generate passwords, passphrases and PINs in your browser. Your
            results stay on this device.
          </p>
          <a
            className="text-link hero-settings"
            href={hrefFor("/generator/character")}
          >
            Customize password settings <Icon icon={faArrowRight} />
          </a>
        </div>
        <Explorer />
      </section>
      <div className="trust-strip">
        <div className="shell trust-inner">
          <span>
            <Icon icon={faMicrochip} />
            Runs on your device
          </span>
          <span>
            <Icon icon={faLock} />
            No account required
          </span>
          <span>
            <Icon icon={faShieldHalved} />
            No tracking cookies
          </span>
        </div>
      </div>
      <section className="shell home-section">
        <h2>Choose a generator</h2>
        <p className="section-desc">
          Start with the rules your account or device accepts.
        </p>
        <FormatCards />
      </section>
      <section className="learning-band">
        <div className="shell learning-grid">
          <div>
            <p className="overline">SECURITY GUIDE</p>
            <h2>What makes a password hard to guess?</h2>
            <p>
              Random choices and human choices behave differently. The generator
              estimates the randomness in your settings. A strength checker
              looks for shortcuts a guesser might take.
            </p>
            <a className="text-link" href={hrefFor("/strength-checker")}>
              Try the strength checker <Icon icon={faArrowRight} />
            </a>
          </div>
          <div className="faq">
            {[
              [
                "How does length change the search space?",
                "With independent choices from 10 digits, each extra position multiplies the number of possible PINs by 10. With 62 letters and digits, each extra position multiplies it by 62.",
              ],
              [
                "Can I use the same password on two sites?",
                "Use a distinct password for each account. If one service exposes a reused password, another account can be at risk. A password manager can help you keep track.",
              ],
              [
                "What does AegisKey save?",
                "Generator results and strength checks stay in memory. Saving a file or copying a result is up to you. The browser can remember your privacy choices and, if you allow it, your theme.",
              ],
              [
                "Can a website prevent screenshots?",
                "Device screenshots, screen recordings and cameras can capture visible information. Consider your surroundings when displaying a secret.",
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <div className="shell bottom-cta">
        <div>
          <h2>Find a format that fits.</h2>
          <p>Compare the four generators side by side.</p>
        </div>
        <a className="text-link" href={hrefFor("/formats")}>
          Compare formats <Icon icon={faArrowRight} />
        </a>
      </div>
    </>
  );
}
