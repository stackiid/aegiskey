import { Article } from "../components/Article";
export function Contact() {
  return (
    <Article
      title="Contact and support"
      intro="Support submissions will open once the project owner configures a contact address and form."
    >
      <h2>Help available now</h2>
      <p>
        For format settings, visit the <a href="#/formats">format guide</a>. For
        storage, visit the <a href="#/privacy-policy">privacy policy</a>. The{" "}
        <a href="#/security">security guide</a> explains the model and its
        limitations.
      </p>
      <h2>Reporting a problem</h2>
      <p>
        Record the page name, browser version and the steps that led to the
        issue. Keep passwords and clipboard contents out of any report.
      </p>
    </Article>
  );
}
