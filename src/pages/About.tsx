import { Article } from "../components/Article";
import { ActionLink } from "../components/Layout";
export function About() {
  return (
    <Article
      title="About AegisKey"
      intro="A browser-based toolkit for understanding and choosing password formats."
    >
      <h2>The format planner</h2>
      <p>
        Explore how length and the size of an alphabet change a random
        password's search space. Character passwords, passphrases, PINs and
        custom alphabets each have a working model.
      </p>
      <h2>Project direction</h2>
      <p>
        You can use the planner without an account or an external word service.
        The <a href="#/strength-checker">strength checker</a> looks for patterns
        on your device. Password generation is still in development.
      </p>
      <ActionLink to="/formats">Open the format guide</ActionLink>
    </Article>
  );
}
