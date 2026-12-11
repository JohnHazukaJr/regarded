import { useState } from "react";
import ReferenceRow from "../components/ReferenceRow";
import RequestDialog from "../components/RequestDialog";
import { useDeleteReference, useMyReferences } from "../hooks/queries";
import { useToast } from "../toast/useToast";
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

function RemoveButton({ reference }: { reference: Reference }) {
  const deleteReference = useDeleteReference();
  const toast = useToast();
  const isVerified = reference.status === "verified";

  async function remove() {
    const question = isVerified
      ? `Remove ${reference.referee_name}'s reference from your profile? This can't be undone.`
      : `Cancel your request to ${reference.referee_name}?`;
    if (!confirm(question)) return;

    try {
      await deleteReference.mutateAsync(reference.id);
      toast(isVerified ? "Reference removed" : "Request canceled");
    } catch {
      toast("Couldn't do that. Try again.");
    }
  }

  return (
    <button className="btn-text danger" onClick={remove} disabled={deleteReference.isPending}>
      {isVerified ? "Remove from profile" : "Cancel request"}
    </button>
  );
}

export default function References() {
  const { data: references, isPending, isError } = useMyReferences();
  const [filter, setFilter] = useState<Filter>("all");
  const [requestOpen, setRequestOpen] = useState(false);

  const all = references ?? [];
  const count = (f: Filter) =>
    f === "all" ? all.length : all.filter((r) => r.status === f).length;
  const shown = filter === "all" ? all : all.filter((r) => r.status === filter);

  return (
    <main className="page">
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

      <div className="tabs" role="toolbar" aria-label="Filter references">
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

      {isError && <p className="empty">Couldn't load your references. Refresh to try again.</p>}
      {!isPending && !isError && shown.length === 0 && (
        <p className="empty">{emptyMessages[filter]}</p>
      )}

      <ul className="ref-list">
        {shown.map((reference) => (
          <ReferenceRow
            key={reference.id}
            reference={reference}
            actions={
              <>
                {reference.status === "pending" && (
                  <span className="muted">Sent to {reference.referee_email}</span>
                )}
                <RemoveButton reference={reference} />
              </>
            }
          />
        ))}
      </ul>

      <RequestDialog open={requestOpen} onClose={() => setRequestOpen(false)} />
    </main>
  );
}
