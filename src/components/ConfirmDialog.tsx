import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";

interface Props {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  // When set, the person must type this exactly (ignoring case) to confirm.
  requireText?: string;
  onConfirm: () => Promise<void> | void;
  onClose: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel = "Cancel",
  danger = false,
  requireText,
  onConfirm,
  onClose,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [typed, setTyped] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      setTyped("");
      setError("");
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  const matches = !requireText || typed.trim().toLowerCase() === requireText.toLowerCase();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!matches) return;
    setPending(true);
    setError("");
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "That didn't work. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <dialog className="modal modal-small" ref={dialog} onClose={onClose} aria-labelledby={titleId}>
      <form className="form" onSubmit={handleSubmit}>
        <h2 id={titleId}>{title}</h2>
        <div className="form-sub">{children}</div>

        {requireText && (
          <label>
            <span>
              Type <strong className="mono">{requireText}</strong> to confirm
            </span>
            <input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
          </label>
        )}

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            {cancelLabel}
          </button>
          <button
            type="submit"
            className={danger ? "btn btn-danger-solid" : "btn"}
            disabled={pending || !matches}
          >
            {pending ? "Working…" : confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
