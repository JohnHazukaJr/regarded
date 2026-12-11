import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { PageError, PageLoading } from "../components/PageState";
import ReferenceRow from "../components/ReferenceRow";
import RequestDialog from "../components/RequestDialog";
import { useMyProfile, useMyReferences, useViewStats } from "../hooks/queries";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useToast } from "../toast/useToast";
import { firstName, greetingFor } from "../lib/format";
import { profileStrength } from "../lib/strength";
import { profileDisplayUrl, profilePath, profileUrl } from "../lib/urls";

const RECENT_COUNT = 5;

function percentChange(current: number, previous: number) {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export default function Overview() {
  useDocumentTitle("Overview");
  const profileQuery = useMyProfile();
  const { data: references, isPending, isError, refetch } = useMyReferences();
  const { data: views } = useViewStats();
  const [requestOpen, setRequestOpen] = useState(false);
  const toast = useToast();

  const profile = profileQuery.data;
  const verified = references?.filter((r) => r.status === "verified").length ?? 0;
  const pending = (references?.length ?? 0) - verified;
  const change = views ? percentChange(views.last_30, views.prior_30) : null;
  const strength = profileStrength({
    headline: profile?.headline ?? null,
    location: profile?.location ?? null,
    verifiedCount: verified,
  });
  const { next } = strength;

  async function copyLink() {
    if (!profile) return;
    try {
      await navigator.clipboard.writeText(profileUrl(profile.username));
      toast("Profile link copied");
    } catch {
      toast("Couldn't copy. Your browser blocked clipboard access.", "error");
    }
  }

  if (profileQuery.isPending) {
    return (
      <main className="page" id="main">
        <PageLoading label="Loading your profile" />
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="page" id="main">
        <PageError title="Couldn't load your profile" onRetry={() => profileQuery.refetch()} />
      </main>
    );
  }

  return (
    <main className="page" id="main">
      <div className="page-head">
        <div>
          <p className="eyebrow">
            {greetingFor(new Date().getHours())}, {firstName(profile.name)}
          </p>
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
            {views?.last_30 ?? "–"}
            {change !== null && (
              <span className={`change${change < 0 ? " down" : ""}`}>
                {change >= 0 ? "+" : ""}
                {change}% vs. previous 30
              </span>
            )}
          </dd>
        </div>
      </dl>

      <div className="strength">
        <div className="strength-head">
          <p>
            <strong>Profile {strength.percent}% ready.</strong> {strength.note}
          </p>
        </div>
        <div
          className="strength-bar"
          role="progressbar"
          aria-label="Profile strength"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={strength.percent}
        >
          <span style={{ width: `${strength.percent}%` }} />
        </div>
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
      </div>

      <section aria-labelledby="recent-title">
        <div className="section-head">
          <h2 id="recent-title">Recent references</h2>
          {references && references.length > 0 && (
            <Link to="/references">
              {references.length > RECENT_COUNT ? `See all ${references.length}` : "Manage"}
            </Link>
          )}
        </div>

        {isPending && <PageLoading label="Loading references" />}
        {isError && <PageError title="Couldn't load your references" onRetry={() => refetch()} />}
        {!isPending && !isError && references.length === 0 && (
          <div className="empty">
            <p>
              No references yet. Start with someone who's seen your work recently, like a manager or
              a coworker you worked closely with.
            </p>
            <button className="btn" onClick={() => setRequestOpen(true)}>
              Request your first reference
            </button>
          </div>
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
