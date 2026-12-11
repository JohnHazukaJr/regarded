import { useEffect, useRef, useState, type FormEvent } from "react";
import { useCreateRequest, useSendRequestEmail } from "../hooks/queries";
import { useAuth } from "../auth/useAuth";
import { relationshipLabels, type Reference, type Relationship } from "../api/types";
import { firstName } from "../lib/format";
import { EMAIL_PATTERN } from "../lib/validation";
import CopyLinkButton, { OpenAsRefereeButton } from "./CopyLinkButton";
import Icon from "./Icon";

interface Props {
  open: boolean;
  onClose: () => void;
}

// What happened after saving: whether the email went out, and why not.
interface Sent {
  reference: Reference;
  emailed: boolean;
  problem: string;
}

export default function RequestDialog({ open, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const doneHeading = useRef<HTMLHeadingElement>(null);
  const createRequest = useCreateRequest();
  const sendEmail = useSendRequestEmail();
  const { isDemo } = useAuth();
  const [error, setError] = useState("");
  const [sent, setSent] = useState<Sent | null>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      form.current?.reset();
      setError("");
      setSent(null);
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  useEffect(() => {
    if (sent) doneHeading.current?.focus();
  }, [sent]);

  const busy = createRequest.isPending || sendEmail.isPending;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    setError("");

    let reference: Reference;
    try {
      reference = await createRequest.mutateAsync({
        referee_name: value("name"),
        referee_email: value("email"),
        relationship: value("relationship") as Relationship,
        company: value("company"),
        note: value("note"),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save the request. Try again.");
      return;
    }

    if (isDemo) {
      setSent({ reference, emailed: false, problem: "Demo accounts don't send email." });
      return;
    }

    try {
      await sendEmail.mutateAsync(reference.id);
      setSent({ reference, emailed: true, problem: "" });
    } catch (err) {
      setSent({
        reference,
        emailed: false,
        problem: err instanceof Error ? err.message : "The email didn't send.",
      });
    }
  }

  const name = sent ? firstName(sent.reference.referee_name) : "";

  return (
    <dialog className="modal" ref={dialog} onClose={onClose} aria-labelledby="requestTitle">
      {sent ? (
        <div className="form">
          <h2 id="requestTitle" ref={doneHeading} tabIndex={-1} className="focus-heading">
            {sent.emailed ? (
              <>
                <Icon name="check" /> Request sent to {name}
              </>
            ) : (
              `Request for ${name} saved`
            )}
          </h2>
          {isDemo ? (
            <p className="form-sub">
              Nothing is emailed in the demo. Play {name} yourself: open the link, write the
              reference, and it shows up as verified on your profile.
            </p>
          ) : (
            <p className="form-sub">
              {sent.emailed
                ? `${name} has a private link at ${sent.reference.referee_email}. You can also copy it and send it yourself, by text or in a message.`
                : `${sent.problem} Copy ${name}'s private link and send it yourself. Anyone with the link can write this reference, so only send it to ${name}.`}
            </p>
          )}
          <div className="modal-actions">
            <CopyLinkButton referenceId={sent.reference.id} className="btn btn-secondary" />
            {isDemo ? (
              <>
                <button type="button" className="btn btn-secondary" onClick={onClose}>
                  Done
                </button>
                <OpenAsRefereeButton referenceId={sent.reference.id} name={name} className="btn" />
              </>
            ) : (
              <button type="button" className="btn" onClick={onClose}>
                Done
              </button>
            )}
          </div>
        </div>
      ) : (
        <form ref={form} className="form" onSubmit={handleSubmit}>
          <h2 id="requestTitle">Request a reference</h2>
          <p className="form-sub">
            {isDemo
              ? "In the demo nothing is emailed. You'll get a link to open yourself."
              : "We'll email them a private link. Once they fill it out, their reference is dated and added to your profile."}
          </p>

          <label>
            Their name
            <input type="text" name="name" required maxLength={100} autoComplete="off" />
          </label>
          <label>
            Their work email
            <input
              type="email"
              name="email"
              required
              pattern={EMAIL_PATTERN}
              title="A full email address, like name@company.com"
              autoComplete="off"
            />
          </label>
          <div className="field-row">
            <label>
              They were your
              <select name="relationship" defaultValue="manager">
                {Object.entries(relationshipLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Company
              <input type="text" name="company" required maxLength={100} />
            </label>
          </div>
          <label>
            <span>
              Note <span className="optional">(optional)</span>
            </span>
            <textarea
              name="note"
              rows={3}
              maxLength={500}
              placeholder="Anything you'd like them to mention"
            />
          </label>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn" disabled={busy}>
              {createRequest.isPending
                ? "Saving…"
                : sendEmail.isPending
                  ? "Sending…"
                  : isDemo
                    ? "Save request"
                    : "Send request"}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
