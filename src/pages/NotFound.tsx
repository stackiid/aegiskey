import { ActionLink } from "../components/Layout";
import { brandIcon } from "../app/links";
export function NotFound() {
  return (
    <section className="shell page missing">
      <img src={brandIcon} alt="" width="70" height="70" />
      <p className="overline">AEGISKEY / 404</p>
      <h1>Page not found</h1>
      <p className="page-intro">
        This address may have changed. Return to the toolkit to generate a
        password or check a sample.
      </p>
      <ActionLink to="/">Return to AegisKey</ActionLink>
    </section>
  );
}
