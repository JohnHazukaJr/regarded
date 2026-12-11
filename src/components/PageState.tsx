import { useEffect, useRef, useState, type ReactNode } from "react";

// Shown while a page's data loads. Waits a moment before appearing so fast
// loads don't flash a spinner.
export function PageLoading({ label = "Loading" }: { label?: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setShow(true), 250);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="page-state" role="status" aria-live="polite">
      {show && (
        <>
          <span className="spinner" aria-hidden="true" />
          <span>{label}…</span>
        </>
      )}
    </div>
  );
}

export function PageError({
  title = "Something went wrong",
  children = "Check your connection and try again.",
  onRetry,
}: {
  title?: string;
  children?: ReactNode;
  onRetry?: () => void;
}) {
  return (
    <div className="page-state page-error" role="alert">
      <h2>{title}</h2>
      <p>{children}</p>
      {onRetry && (
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

// A page heading that takes focus when it appears, for views that replace a
// form (like "Check your email") so screen readers announce the change.
export function FocusHeading({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <h1 ref={ref} tabIndex={-1} className="focus-heading">
      {children}
    </h1>
  );
}
