import { hrefFor } from "../app/links";
import {
  faFingerprint,
  faLayerGroup,
  faGrip,
  faSliders,
  faLock,
} from "@fortawesome/free-solid-svg-icons";
import { Icon } from "../components/Icon";
import { CharacterGenerator } from "../features/generators/CharacterGenerator";
import { PinGenerator } from "../features/generators/PinGenerator";
import { PassphraseGenerator } from "../features/generators/PassphraseGenerator";
import { formats, type Format } from "../features/formats";

const tabs = {
  character: ["Character", faFingerprint],
  passphrase: ["Passphrase", faLayerGroup],
  pin: ["Numeric PIN", faGrip],
  custom: ["Custom", faSliders],
} as const;
export function GeneratorPage({ format }: { format: Format }) {
  return (
    <div className="shell page generator-page">
      <nav aria-label="Password generators" className="generator-tabs">
        {formats.map((f) => (
          <a
            key={f.id}
            aria-current={format.id === f.id ? "page" : undefined}
            aria-label={f.name}
            href={hrefFor(`/generator/${f.id}`)}
          >
            <Icon icon={tabs[f.id][1]} />
            {tabs[f.id][0]}
          </a>
        ))}
      </nav>
      <h1>{format.name}</h1>
      <p className="page-intro">{format.description}</p>
      {format.id === "passphrase" ? (
        <PassphraseGenerator format={format} />
      ) : format.id === "pin" ? (
        <PinGenerator format={format} />
      ) : (
        <CharacterGenerator format={format} />
      )}
      <p className="local-assurance">
        <Icon icon={faLock} />
        Generated on this device. Clear removes the result here. Clipboard
        copies and saved files stay under your control.
      </p>
      <section className="read-section">
        <h2>How this generator works</h2>
        <p>{format.details}</p>
        {format.id === "passphrase" && (
          <p>
            The built-in list includes {format.pool.toLocaleString("en-US")}{" "}
            words from the{" "}
            <a href="https://www.eff.org/dice" rel="noreferrer">
              EFF Long Wordlist
            </a>
            . We omitted four hyphenated entries.
          </p>
        )}
        <p>
          Changing the settings clears previous results. Each new result uses
          Web Crypto.{" "}
          <a href={hrefFor("/security")}>Read about the calculations</a>
        </p>
      </section>
    </div>
  );
}
