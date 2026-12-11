import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import ConfirmDialog from "../components/ConfirmDialog";
import CopyLinkButton, { OpenAsRefereeButton } from "../components/CopyLinkButton";
import { PageError, PageLoading } from "../components/PageState";
import ReferenceRow from "../components/ReferenceRow";
import RequestDialog from "../components/RequestDialog";
import { useAuth } from "../auth/useAuth";
import { useDeleteReference, useMyReferences, useSendRequestEmail } from "../hooks/queries";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useToast } from "../toast/useToast";
import { firstName } from "../lib/format";
import { canResend, timeAgo } from "../lib/time";
import type { Reference, ReferenceStatus } from "../api/types";

type Filter = "all" | ReferenceStatus;

const tabs: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "verified", label: "Verified" },
  { value: "pending", label: "Waiting" },
];

const emptyMessages: Record<Filter, string> = {
  all: "No references yet. Request one from someone you've worked with and it'll show up here.",
  verified: "None verified yet. They move here once the person submits their reference.",
  pending: "No requests waiting on a reply.",
};

function isFilter(value: string | null): value is Filter {
  return value === "all" || value === "verified" || value === "pending";
}

function ResendButton({ reference }: { reference: Reference }) {
  const sendEmail = useSendRequestEmail();
  const toast = useToast();

  async function resend() {
    try {
      await sendEmail.mutateAsync(reference.id);
      toast(`Sent again to ${reference.referee_email}`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "The email didn't send.", "error");
    }
  }

  if (!canResend(reference.last_emailed_at)) return null;

  return (
    <button className="btn-text" onClick={resend} disabled={sendEmail.isPending}>
      {sendEmail.isPending ? "Sending…" : reference.last_emailed_at ? "Resend email" : "Send email"}
    </button>
  );
}

function PendingDetails({ reference, isDemo }: { reference: Reference; isDemo: boolean }) {
  if (isDemo) return <span className="muted">Sample request, not emailed</span>;
  return (
    <span className="muted">
      {reference.last_emailed_at
        ? `Emailed to ${reference.referee_email} ${timeAgo(reference.last_emailed_at)}`
        : `Not emailed yet (${reference.referee_email})`}
    </span>
  );
}

export default function References() {
  useDocumentTitle("References");
  const { isDemo } = useAuth();
  const { data: references, isPending, isError, refetch } = useMyReferences();
  const deleteReference = useDeleteReference();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [requestOpen, setRequestOpen] = useState(false);
  const [removing, setRemoving] = useState<Reference | null>(null);

  const raw = params.get("filter");
  const filter: Filter = isFilter(raw) ? raw : "all";

  function setFilter(next: Filter) {
    setParams(next === "all" ? {} : { filter: next }, { replace: true });
  }

  const all = references ?? [];
  const count = (f: Filter) =>
    f === "all" ? all.length : all.filter((r) => r.status === f).length;
  const shown = filter === "all" ? all : all.filter((r) => r.status === filter);

  const removingVerified = removing?.status === "verified";

  return (
    <main className="page" id="main">
      <div className="page-head">
        <div>
          <h1>References</h1>
          <p className="page-sub">
            Each one is dated and stays on your profile, so you only have to ask once.
          </p>
        </div>
        <button className="btn" onClick={() => setRequestOpen(true)}>
          Request a reference
        </button>
      </div>

      <div className="tabs" role="group" aria-label="Filter references">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            className={`tab${filter === tab.value ? " active" : ""}`}
            aria-pressed={filter === tab.value}
            onClick={() => setFilter(tab.value)}
          >
            {tab.label} <span className="tab-count">{count(tab.value)}</span>
          </button>
        ))}
      </div>

      {isPending && <PageLoading label="Loading references" />}
      {isError && <PageError title="Couldn't load your references" onRetry={() => refetch()} />}
      {!isPending && !isError && shown.length === 0 && (
        <p className="empty">{emptyMessages[filter]}</p>
      )}

      <ul className="ref-list">
        {shown.map((reference) => (
          <ReferenceRow
            key={reference.id}
            reference={reference}
            actions={
              reference.status === "pending" ? (
                <>
                  <PendingDetails reference={reference} isDemo={isDemo} />
                  <span className="action-group">
                    {isDemo && (
                      <OpenAsRefereeButton
                        referenceId={reference.id}
                        name={firstName(reference.referee_name)}
                      />
                    )}
                    <CopyLinkButton referenceId={reference.id} label="Copy link" />
                    {!isDemo && <ResendButton reference={reference} />}
                    <button className="btn-text danger" onClick={() => setRemoving(reference)}>
                      Cancel request
                    </button>
                  </span>
                </>
              ) : (
                <span className="action-group end">
                  <button className="btn-text danger" onClick={() => setRemoving(reference)}>
                    Remove from profile
                  </button>
                </span>
              )
            }
          />
        ))}
      </ul>

      <RequestDialog open={requestOpen} onClose={() => setRequestOpen(false)} />

      <ConfirmDialog
        open={removing !== null}
        title={removingVerified ? "Remove this reference?" : "Cancel this request?"}
        confirmLabel={removingVerified ? "Remove reference" : "Cancel request"}
        cancelLabel={removingVerified ? "Keep it" : "Keep waiting"}
        danger
        onClose={() => setRemoving(null)}
        onConfirm={async () => {
          if (!removing) return;
          try {
            await deleteReference.mutateAsync(removing.id);
          } catch {
            throw new Error("Couldn't do that. Check your connection and try again.");
          }
          toast(removingVerified ? "Reference removed" : "Request canceled");
        }}
      >
        {removing &&
          (removingVerified
            ? `${removing.referee_name}'s reference comes off your public profile. This can't be undone; you'd have to ask them again.`
            : `${removing.referee_name}'s link stops working. You can send a new request later.`)}
      </ConfirmDialog>
    </main>
  );
}
