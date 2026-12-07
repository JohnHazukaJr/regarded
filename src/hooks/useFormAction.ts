import { useState, type FormEvent } from "react";

// Wraps an async form handler with a pending flag and a user-facing error message.
export function useFormAction(action: (data: FormData) => Promise<void>) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setPending(true);
    try {
      await action(new FormData(e.currentTarget));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setPending(false);
    }
  }

  return { onSubmit, pending, error };
}

export function field(data: FormData, key: string) {
  return String(data.get(key) ?? "").trim();
}
