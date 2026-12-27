import { hrefFor } from "../app/links";
import { Article } from "../components/Article";
import { ActionLink } from "../components/Layout";
export function About() {
  return (
    <Article
      title="About AegisKey"
      intro="A browser-based toolkit for creating passwords and checking their strength."
    >
      <h2>Four local generators</h2>
      <p>
        Make a character password, passphrase, numeric PIN or custom password.
        Choose the rules for your account, generate a result and reveal or copy
        it when ready.
      </p>
      <h2>On your device</h2>
      <p>
        You can use all four tools without an account or an external word
        service. The <a href={hrefFor("/strength-checker")}>strength checker</a>{" "}
        looks for patterns on your device.
      </p>
      <ActionLink to="/formats">Open the generators</ActionLink>
    </Article>
  );
}
