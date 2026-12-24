import { Article } from "../components/Article";
import { ActionLink } from "../components/Layout";
export function NotFound() {
  return (
    <Article
      title="Page not found"
      intro="This address does not match an AegisKey page."
    >
      <ActionLink to="/">Return to overview</ActionLink>
    </Article>
  );
}
