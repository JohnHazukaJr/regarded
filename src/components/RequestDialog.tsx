import { useEffect, useRef, useState, type FormEvent } from "react";
import { useCreateRequest } from "../hooks/queries";
import { useToast } from "../toast/useToast";
import { relationshipLabels, type Relationship } from "../api/types";
import { firstName } from "../lib/format";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function RequestDialog({ open, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const createRequest = useCreateRequest();
  const toast = useToast();
  const [error, setError] = useState("");

  useEffect(() => {
    if (open && !dialog.current?.open) {
      form.current?.reset();
      setError("");
      dialog.current?.showModal();
    } else if (!open && dialog.current?.open) {
      dialog.current.close();
    }
  }, [open]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();

    try {
      const ref = await createRequest.mutateAsync({
        referee_name: value("name"),
        referee_email: value("email"),
        relationship: value("relationship") as Relationship,
        company: value("company"),
        note: value("note"),
      });
      toast(`Request for ${firstName(ref.referee_name)} saved`);
      onClose();
    } catch {
      setError("Couldn't save the request. Check your connection and try again.");
    }
  }

  return (
    <dialog className="modal" ref={dialog} onClose={onClose} aria-labelledby="requestTitle">
      <form ref={form} className="form" onSubmit={handleSubmit}>
        <h2 id="requestTitle">Request a reference</h2>
        <p className="form-sub">
          We'll email them a link. Once they fill it out, their reference is dated and added to your
          profile.
        </p>

        <label>
          Their name
          <input type="text" name="name" required maxLength={100} autoComplete="off" />
        </label>
        <label>
          Their email
          <input type="email" name="email" required autoComplete="off" />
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
          Note <span className="optional">(optional)</span>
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
          <button type="submit" className="btn" disabled={createRequest.isPending}>
            {createRequest.isPending ? "Saving…" : "Send request"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
