import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import ReferenceRow from "../components/ReferenceRow";
import RequestDialog from "../components/RequestDialog";
import { useMyProfile, useMyReferences, useViewStats } from "../hooks/queries";
import { useToast } from "../toast/useToast";
import { profileStrength } from "../lib/strength";
import { profileDisplayUrl, profilePath, profileUrl } from "../lib/urls";

const RECENT_COUNT = 5;

function percentChange(current: number, previous: number) {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export default function Overview() {
  const { data: profile } = useMyProfile();
  const { data: references, isPending, isError } = useMyReferences();
  const { data: views } = useViewStats();
  const [requestOpen, setRequestOpen] = useState(false);
  const toast = useToast();

  const verified = references?.filter((r) => r.status === "verified").length ?? 0;
  const pending = (references?.length ?? 0) - verified;
  const change = views ? percentChange(views.last_30, views.prior_30) : null;
  const { next } = profileStrength({
    headline: profile?.headline ?? null,
    location: profile?.location ?? null,
    verifiedCount: verified,
  });

  async function copyLink() {
    if (!profile) return;
    try {
      await navigator.clipboard.writeText(profileUrl(profile.username));
      toast("Profile link copied");
    } catch {
      toast("Couldn't copy. Your browser blocked clipboard access.");
    }
  }

  if (!profile) return null;

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1>{profile.name}</h1>
          <p className="profile-url">
            <Link to={profilePath(profile.username)}>{profileDisplayUrl(profile.username)}</Link>
            <button className="btn-text" onClick={copyLink}>
              <Icon name="copy" />
              Copy link
            </button>
          </p>
        </div>
        <button className="btn" onClick={() => setRequestOpen(true)}>
          Request a reference
        </button>
      </div>

      <dl className="figures">
        <div>
          <dt>Verified references</dt>
          <dd>{verified}</dd>
        </div>
        <div>
          <dt>Waiting on a reply</dt>
          <dd>{pending}</dd>
        </div>
        <div>
          <dt>Profile views, last 30 days</dt>
          <dd>
            {views?.last_30 ?? 0}
            {change !== null && (
              <span className={`change${change < 0 ? " down" : ""}`}>
                {change >= 0 ? "+" : ""}
                {change}% vs. previous 30
              </span>
            )}
          </dd>
        </div>
      </dl>

      {next && (
        <p className="next-step">
          <strong>Next:</strong> {next.hint}.{" "}
          {"to" in next.action ? (
            <Link to={next.action.to}>{next.action.label}</Link>
          ) : (
            <button className="btn-text" onClick={() => setRequestOpen(true)}>
              {next.action.label}
            </button>
          )}
        </p>
      )}

      <section>
        <div className="section-head">
          <h2>Recent references</h2>
          {references && references.length > RECENT_COUNT && (
            <Link to="/references">See all {references.length}</Link>
          )}
        </div>

        {isError && <p className="empty">Couldn't load your references. Refresh to try again.</p>}
        {!isPending && !isError && references.length === 0 && (
          <p className="empty">
            No references yet. Start with someone who's seen your work recently, like a manager or a
            coworker you worked closely with.
          </p>
        )}

        <ul className="ref-list">
          {references?.slice(0, RECENT_COUNT).map((reference) => (
            <ReferenceRow key={reference.id} reference={reference} clampBody />
          ))}
        </ul>
      </section>

      <RequestDialog open={requestOpen} onClose={() => setRequestOpen(false)} />
    </main>
  );
}
