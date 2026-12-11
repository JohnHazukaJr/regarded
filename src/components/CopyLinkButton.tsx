import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "./Icon";
import { getRequestToken } from "../api/references";
import { appUrl, requestPath } from "../lib/urls";
import { useToast } from "../toast/useToast";

// Copies the private response link for a pending request.
export default function CopyLinkButton({
  referenceId,
  className = "btn-text",
  label = "Copy their link",
}: {
  referenceId: string;
  className?: string;
  label?: string;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function copy() {
    setBusy(true);
    try {
      const link = appUrl(requestPath(await getRequestToken(referenceId)));
      try {
        await navigator.clipboard.writeText(link);
        toast("Link copied. Only send it to the person you asked.");
      } catch {
        // Clipboard blocked (some browsers, http): show it so it can be copied by hand.
        window.prompt("Copy this link:", link);
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : "Couldn't get the link.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" className={className} onClick={copy} disabled={busy}>
      <Icon name="copy" />
      {label}
    </button>
  );
}

// Demo only: opens the referee's page directly so the visitor can play the referee.
export function OpenAsRefereeButton({
  referenceId,
  name,
  className = "btn-text",
}: {
  referenceId: string;
  name: string;
  className?: string;
}) {
  const toast = useToast();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  async function open() {
    setBusy(true);
    try {
      navigate(requestPath(await getRequestToken(referenceId)));
    } catch (err) {
      toast(err instanceof Error ? err.message : "Couldn't open the link.", "error");
      setBusy(false);
    }
  }

  return (
    <button type="button" className={className} onClick={open} disabled={busy}>
      Write it as {name}
    </button>
  );
}
