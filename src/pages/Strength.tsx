import { Article } from "../components/Article";
import { ActionLink } from "../components/Layout";
export function Strength() {
  return (
    <Article
      title="Strength checker"
      intro="A locally running pattern estimator is planned for the next development phase."
    >
      <h2>What a checker measures</h2>
      <p>
        People choose words, dates, repeats and keyboard patterns. A guesser can
        try those before exploring every possible combination. Counting
        character categories alone can miss those shortcuts.
      </p>
      <h2>What you can try now</h2>
      <p>
        Use the format planner to compare independent random choices. Its
        entropy estimate applies to the model you select. This preview does not
        accept a real password for analysis.
      </p>
      <ActionLink to="/formats">Explore the planner</ActionLink>
    </Article>
  );
}
