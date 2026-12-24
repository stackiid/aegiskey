import { Article } from "../components/Article";
import { ActionLink } from "../components/Layout";
export function About() {
  return (
    <Article
      title="About AegisKey"
      intro="A browser-based toolkit for understanding and choosing password formats."
    >
      <h2>The first build</h2>
      <p>
        Explore how length and the size of an alphabet change a random
        password's search space. Character passwords, passphrases, PINs and
        custom alphabets each have a working model.
      </p>
      <h2>Project direction</h2>
      <p>
        The next phase builds and tests local generators and an offline strength
        estimator. This release already lets you use the planner without an
        account or an external word service.
      </p>
      <ActionLink to="/formats">Open the format guide</ActionLink>
    </Article>
  );
}
