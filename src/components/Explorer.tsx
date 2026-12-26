import { ResultPanel } from "../features/generators/ResultPanel";
import { generateCharacter } from "../core/engine/character";
import { useState } from "react";
import { faSliders } from "@fortawesome/free-solid-svg-icons";
import { searchBits } from "../features/formats";
import { Icon } from "./Icon";
import { Range } from "./Range";
import { Dial } from "./Dial";
import { InfoDialog } from "./Dialog";
export function Explorer() {
  const [length, setLength] = useState(16);
  const bits = searchBits(length, 62);
  return (
    <section className="explorer" aria-labelledby="explorer-title">
      <div className="explorer-heading">
        <div>
          <Icon icon={faSliders} />
          <h2 id="explorer-title">Quick password</h2>
        </div>
        <InfoDialog title="How the explorer works">
          <p>
            Each character is drawn independently from 26 lowercase letters, 26
            uppercase letters and 10 digits. The model multiplies the length by
            log<sub>2</sub>(62).
          </p>
          <p>
            The dial shows the selected length. Bits describe the model's search
            space. A human-chosen password can be much easier to guess.
          </p>
        </InfoDialog>
      </div>
      <div className="instrument">
        <Dial value={length} max={32} />
        <div className="readout">
          <span className="instrument-label">THEORETICAL ENTROPY</span>
          <p aria-live="polite" aria-atomic="true">
            <strong className="value-change" key={length}>
              {bits?.toFixed(1)}
            </strong>{" "}
            <span>bits</span>
          </p>
          <span className="instrument-pool">62 possible characters</span>
        </div>
      </div>
      <Range
        label="Password length"
        min={1}
        max={32}
        value={length}
        unit="characters"
        onChange={setLength}
      />
      <ResultPanel
        compact
        noun="password"
        settings={length}
        generate={() => ({
          value: generateCharacter(length, {
            mode: "mixed",
            digits: true,
            symbols: false,
          }).value,
          detail: `${length} ${length === 1 ? "character" : "characters"}`,
        })}
      />
    </section>
  );
}
