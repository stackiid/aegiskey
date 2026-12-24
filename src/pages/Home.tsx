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
import { ActionLink } from "../components/Layout";
import { Explorer } from "../components/Explorer";
import { formats } from "../features/formats";
const symbols = [faFingerprint, faLayerGroup, faGrip, faSliders] as const;
export function FormatCards() {
  return (
    <div className="format-cards">
      {formats.map((f, i) => (
        <a
          href={`#/generator/${f.id}`}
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
            Secure passwords.
            <br />
            <em>Private by design.</em>
          </h1>
          <p className="lede">
            Explore four password formats and see how each choice changes the
            search space, right in your browser.
          </p>
          <ActionLink to="/formats">Explore formats</ActionLink>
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
            No analytics
          </span>
        </div>
      </div>
      <section className="shell home-section">
        <h2>Choose a password format</h2>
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
              Random choices and human choices behave differently. The format
              planner counts possibilities. A strength checker looks for
              shortcuts a guesser might take.
            </p>
            <a className="text-link" href="#/strength-checker">
              Understand strength estimates <Icon icon={faArrowRight} />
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
                "The format planner keeps its controls in memory. The browser can remember your theme and whether you acknowledged the privacy notice.",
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
          <p>Compare the four models side by side.</p>
        </div>
        <ActionLink to="/formats">Compare formats</ActionLink>
      </div>
    </>
  );
}
