import { developerPortfolio, supportEmail } from "../app/contactDetails";
import { hrefFor } from "../app/links";
import "../styles/support.css";
import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import {
  faArrowRight,
  faArrowUpRightFromSquare,
  faEnvelope,
  faCode,
  faCircleCheck,
  faCircleExclamation,
  faClipboard,
  faFingerprint,
  faLifeRing,
  faLock,
  faPaperPlane,
  faPen,
  faShieldHalved,
  faSliders,
} from "@fortawesome/free-solid-svg-icons";
import { Icon } from "../components/Icon";
import { Select } from "../components/Select";
import { useNotify } from "../components/Notifications";
import {
  contactUrl,
  fields,
  topics,
  sendContact,
  validate,
  type Field,
  type Message,
  type Issues,
} from "../features/contact";

const empty: Message = {
  name: "",
  email: "",
  category: "",
  subject: "",
  message: "",
  consent: false,
};
const problems = {
  limited: "Too many requests. Wait a few minutes before trying again.",
  invalid:
    "Formspree couldn’t accept these details. Check your email and message.",
  failed:
    "We couldn’t confirm delivery. Check your connection before trying again.",
  timeout:
    "Delivery is taking too long. Check your inbox before sending another copy.",
};
function SupportLinks() {
  return (
    <aside className="support-links" aria-label="Related help">
      <div className="support-banner">
        <Icon icon={faLock} />
        <h2>Keep your secrets safe</h2>
        <p>
          Describe the issue using an example. Leave out real passwords, PINs,
          recovery codes and private keys.
        </p>
      </div>
      <h2>Get in touch</h2>
      <a className="contact-email" href={`mailto:${supportEmail}`}>
        <Icon icon={faEnvelope} />
        <span>{supportEmail}</span>
        <Icon icon={faArrowRight} />
      </a>
      <a href={developerPortfolio} target="_blank" rel="noopener noreferrer">
        <Icon icon={faCode} />
        Developer portfolio
        <Icon icon={faArrowUpRightFromSquare} />
      </a>
      <h2>Quick answers</h2>
      {(
        [
          [faSliders, "/formats", "Choose a generator"],
          [faFingerprint, "/strength-checker", "Check password strength"],
          [faShieldHalved, "/security", "How AegisKey works"],
          [faLock, "/privacy-policy", "How we handle your data"],
        ] as const
      ).map(([icon, href, text]) => (
        <a key={href} href={hrefFor(href)}>
          <Icon icon={icon} />
          {text}
          <Icon icon={faArrowRight} />
        </a>
      ))}
    </aside>
  );
}
export function Contact() {
  const [draft, setDraft] = useState(empty);
  const [issues, setIssues] = useState<Issues>({});
  const [error, setError] = useState("");
  const [stage, setStage] = useState<"editing" | "review" | "sending" | "sent">(
    "editing",
  );
  const [endpoint, setEndpoint] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const request = useRef<AbortController | null>(null);
  const notify = useNotify();
  const busy = stage === "sending";
  const report = useRef<HTMLHeadingElement>(null);
  const busyMessage = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    if (
      import.meta.env.MODE !== "standalone" &&
      /^https?:$/.test(location.protocol)
    )
      setEndpoint(contactUrl(form.current?.getAttribute("action") ?? null));
    function discard() {
      request.current?.abort();
      request.current = null;
      setDraft(empty);
      setIssues({});
      setStage("editing");
      setError("");
    }
    window.addEventListener("pagehide", discard);
    return () => {
      request.current?.abort();
      request.current = null;
      window.removeEventListener("pagehide", discard);
    };
  }, []);
  useLayoutEffect(() => {
    if (stage === "sent" || stage === "review") report.current?.focus();
    if (error) busyMessage.current?.focus();
  }, [stage, error]);
  function change(key: Field, value: string) {
    const updated = { ...draft, [key]: value };
    setDraft(updated);
    if (issues[key])
      setIssues((prev) => ({ ...prev, [key]: validate(updated)[key] }));
    setError("");
  }
  function description(key: Field) {
    return issues[key] ? "error-" + key : undefined;
  }
  function hint(key: Field) {
    return issues[key] ? (
      <small className="field-error" id={description(key)}>
        {issues[key]}
      </small>
    ) : null;
  }
  function input(
    key: "name" | "email" | "subject",
    label: string,
    placeholder: string,
    max: number,
  ) {
    return (
      <div className="form-field">
        <label htmlFor={"support-" + key}>{label}</label>
        <input
          id={"support-" + key}
          name={key}
          value={draft[key]}
          required
          type={key === "email" ? "email" : "text"}
          placeholder={placeholder}
          maxLength={max}
          autoComplete={key === "subject" ? "off" : key}
          aria-invalid={!!issues[key]}
          aria-describedby={description(key)}
          onChange={(event) => change(key, event.currentTarget.value)}
        />
        {hint(key)}
      </div>
    );
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = event.currentTarget;
    if (request.current || stage !== "editing") return;
    const errors = validate(draft);
    setIssues(errors);
    setError("");
    const first = fields.find((k) => errors[k]);
    if (first) {
      target.querySelector<HTMLElement>("#support-" + first)?.focus();
      return;
    }
    if (!endpoint) {
      setStage("review");
      return;
    }
    if (
      target.querySelector<HTMLInputElement>('[name="_gotcha"]')?.value ||
      contactUrl(target.getAttribute("action")) !== endpoint
    ) {
      setError(problems.invalid);
      return;
    }
    const job = new AbortController();
    request.current = job;
    setStage("sending");
    const timer = window.setTimeout(() => job.abort(), 15000);
    try {
      const result = await sendContact(endpoint, draft, job.signal);
      if (request.current !== job) return;
      if (result === "sent") {
        setStage("sent");
        setDraft(empty);
        notify("sent");
      } else {
        setStage("editing");
        setError(problems[result]);
        notify("deliveryError");
      }
    } catch {
      if (request.current !== job) return;
      setStage("editing");
      setError(job.signal.aborted ? problems.timeout : problems.failed);
      notify("deliveryError");
    } finally {
      window.clearTimeout(timer);
      if (request.current === job) request.current = null;
    }
  }
  const plain = [
    draft.subject,
    draft.category,
    "",
    draft.message,
    "",
    draft.name,
    draft.email,
    "Reply requested: " + (draft.consent ? "Yes" : "No"),
  ].join("\n");
  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(plain);
      setError("");
      notify("draft");
    } catch {
      setError(
        "Clipboard access is blocked. Select the text above to copy it manually.",
      );
    }
  }
  function edit() {
    setStage("editing");
    setError("");
    requestAnimationFrame(() =>
      form.current?.querySelector<HTMLInputElement>("#support-name")?.focus(),
    );
  }
  return (
    <div className="shell page support">
      <div className="support-intro">
        <p className="overline">
          <Icon icon={faLifeRing} /> SUPPORT
        </p>
        <h1>Contact and support</h1>
        <p className="page-intro">
          Ask a question, report a problem or suggest an improvement.
        </p>
      </div>
      <div className="contact-grid">
        <section className="support-card">
          {/* The build reads this public endpoint to generate the contact policy. */}
          <form
            action="https://formspree.io/f/mnpvdnvd"
            method="post"
            ref={form}
            className="support-form"
            data-sensitive=""
            noValidate
            onSubmit={submit}
            aria-label="Contact support"
            aria-busy={busy}
          >
            {stage === "sent" ? (
              <div className="contact-summary">
                <Icon icon={faCircleCheck} />
                <h2 tabIndex={-1} ref={report}>
                  Message submitted
                </h2>
                <p>
                  Thanks for getting in touch. Formspree accepted your message
                  for the AegisKey team.
                </p>
                <button type="button" className="action-link" onClick={edit}>
                  Write another message
                </button>
              </div>
            ) : stage === "review" ? (
              <div className="contact-summary">
                <h2 ref={report} tabIndex={-1}>
                  Review your draft
                </h2>
                <p>
                  This copy has no delivery connection. Nothing has been sent.
                  Copy your draft before leaving this page.
                </p>
                <pre>{plain}</pre>
                <div className="review-actions">
                  <button type="button" className="quiet-btn" onClick={edit}>
                    <Icon icon={faPen} />
                    Edit draft
                  </button>
                  <button
                    type="button"
                    className="action-link"
                    onClick={() => void copyDraft()}
                  >
                    <Icon icon={faClipboard} />
                    Copy draft
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="form-heading">
                  <h2>Write a message</h2>
                  <span>All fields required unless marked optional</span>
                </div>
                {!endpoint && (
                  <div className="contact-note">
                    <Icon icon={faCircleExclamation} />
                    <span>
                      Delivery is off in this copy. You can review and copy a
                      draft here.
                    </span>
                  </div>
                )}
                <fieldset disabled={busy}>
                  <legend className="sr-only">Message details</legend>
                  <div className="form-pair">
                    {input("name", "Name", "Your name", 80)}
                    {input("email", "Email", "you@example.com", 254)}
                  </div>
                  <div className="form-field">
                    <label htmlFor="support-category">Topic</label>
                    <Select
                      id="support-category"
                      label="Topic"
                      options={topics.map((t) => [t, t])}
                      value={draft.category}
                      required
                      errorId={description("category")}
                      onChange={(value) => change("category", value)}
                    />
                    {hint("category")}
                  </div>
                  {input(
                    "subject",
                    "Subject",
                    "What do you need help with?",
                    120,
                  )}
                  <div className="form-field">
                    <label htmlFor="support-message">
                      Message{" "}
                      <span aria-hidden="true">
                        {draft.message.length.toLocaleString("en-US")} / 3,000
                      </span>
                    </label>
                    <textarea
                      name="message"
                      id="support-message"
                      required
                      maxLength={3000}
                      rows={5}
                      value={draft.message}
                      placeholder="Tell us what happened or what you’d like to see. Leave out passwords and other sensitive details."
                      aria-invalid={!!issues.message}
                      aria-describedby={description("message")}
                      onChange={(e) => change("message", e.currentTarget.value)}
                    />
                    {hint("message")}
                  </div>
                  <input
                    type="text"
                    name="_gotcha"
                    hidden
                    aria-hidden="true"
                    autoComplete="off"
                    tabIndex={-1}
                  />
                  <label className="reply-choice">
                    <input
                      type="checkbox"
                      name="consent"
                      checked={draft.consent}
                      onChange={(e) =>
                        setDraft({ ...draft, consent: e.currentTarget.checked })
                      }
                    />
                    <span>
                      I'd like an email reply. <span>(Optional)</span>
                    </span>
                  </label>
                </fieldset>
                <div className="form-end">
                  <p>
                    {endpoint
                      ? "Formspree processes your details when you send this message. "
                      : "Drafts clear when you leave. "}
                    <a
                      href={hrefFor("/privacy-policy")}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Privacy policy
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </p>
                  <button className="action-link" type="submit" disabled={busy}>
                    {busy ? (
                      <span className="control-loader">Sending…</span>
                    ) : endpoint ? (
                      <>
                        Send message <Icon icon={faPaperPlane} />
                      </>
                    ) : (
                      <>
                        Review draft <Icon icon={faArrowRight} />
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
            {error && (
              <p
                role="alert"
                tabIndex={-1}
                ref={busyMessage}
                className="form-error"
              >
                {error}
              </p>
            )}
          </form>
        </section>
        <SupportLinks />
      </div>
    </div>
  );
}
