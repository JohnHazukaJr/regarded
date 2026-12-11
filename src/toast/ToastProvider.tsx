import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ToastContext, type ToastTone } from "./context";

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState<ToastTone>("info");
  const [visible, setVisible] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const show = useCallback((text: string, nextTone: ToastTone = "info") => {
    setMessage(text);
    setTone(nextTone);
    setVisible(true);
    window.clearTimeout(timer.current);
    // Errors stay up longer: they usually need reading.
    timer.current = window.setTimeout(() => setVisible(false), nextTone === "error" ? 6000 : 3000);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const isError = tone === "error";

  return (
    <ToastContext.Provider value={show}>
      {children}
      {/* Two live regions so errors interrupt and confirmations don't. */}
      <div className="sr-only" role="status" aria-live="polite">
        {visible && !isError ? message : ""}
      </div>
      <div className="sr-only" role="alert">
        {visible && isError ? message : ""}
      </div>
      <div
        className={`toast${visible ? " show" : ""}${isError ? " error" : ""}`}
        aria-hidden="true"
      >
        {message}
      </div>
    </ToastContext.Provider>
  );
}
