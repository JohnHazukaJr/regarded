import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import RequestDialog from "../components/RequestDialog";
import { useMyProfile, useMyReferences } from "../hooks/queries";
import { useToast } from "../toast/useToast";
import { firstName, greetingFor, plural } from "../lib/format";
import { profileStrength } from "../lib/strength";
import { profileDisplayUrl, profilePath, profileUrl } from "../lib/urls";

function summaryText(verified: number, pending: number) {
  if (verified + pending === 0) {
    return "You don't have any references yet. Start by asking someone you've worked with.";
  }
  const waiting = pending === 1 ? "request waiting" : "requests waiting";
  return `You have ${plural(verified, "verified reference")} and ${pending} ${waiting} on a reply.`;
}

export default function Overview() {
  const { data: profile } = useMyProfile();
  const { data: references, isError } = useMyReferences();
  const [requestOpen, setRequestOpen] = useState(false);
  const toast = useToast();

  const now = new Date();
  const verified = references?.filter((r) => r.status === "verified").length ?? 0;
  const pending = (references?.length ?? 0) - verified;
  const strength = profileStrength({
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

  const next = strength.next;

  return (
    <main className="content">
      <section className="hero">
        <div>
          <p className="eyebrow date">
            {now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <h1 className="greeting">
            {greetingFor(now.getHours())}
            {profile ? `, ${firstName(profile.name)}.` : "."}
          </h1>
          <p className="lede">
            {isError
              ? "Couldn't load your references. Refresh to try again."
              : references && summaryText(verified, pending)}
          </p>
        </div>
        <button className="btn-primary" onClick={() => setRequestOpen(true)}>
          <Icon name="plus" strokeWidth={2.5} />
          Request a reference
        </button>
      </section>

      <section className="grid-3">
        <article className="card stat">
          <div className="card-top">
            <span className="badge badge-green">
              <Icon name="shield" />
            </span>
          </div>
          <div className="stat-body">
            <span className="stat-num">{verified}</span>
            <div>
              <h3>Verified references</h3>
              <p>Ready to share</p>
            </div>
          </div>
        </article>

        <article className="card stat">
          <div className="card-top">
            <span className="badge badge-orange">
              <Icon name="clock" />
            </span>
          </div>
          <div className="stat-body">
            <span className="stat-num">{pending}</span>
            <div>
              <h3>Pending requests</h3>
              <p>Awaiting a response</p>
            </div>
          </div>
        </article>

        <article className="card profile-card">
          <div className="card-top">
            <span className="badge badge-dark">
              <Icon name="link" />
            </span>
            <span className="live">
              <span className="live-dot" />
              Live
            </span>
          </div>
          <p className="profile-label">Public profile</p>
          <div className="profile-link-row">
            {profile && (
              <Link to={profilePath(profile.username)}>{profileDisplayUrl(profile.username)}</Link>
            )}
            <button className="copy-btn" onClick={copyLink} aria-label="Copy profile link">
              <Icon name="copy" />
            </button>
          </div>
        </article>
      </section>

      <section className="grid-2">
        <article className="card strength">
          <div className="strength-head">
            <div>
              <h3>Profile strength</h3>
              <p>{strength.note}</p>
            </div>
            <span className="strength-pct">{strength.percent}%</span>
          </div>
          <div className="progress">
            <div className="progress-fill" style={{ width: `${strength.percent}%` }} />
          </div>
          <div className={`strength-foot${next ? "" : " is-complete"}`}>
            <span className="check">
              <Icon name="check" strokeWidth={3} />
            </span>
            <span>{next ? next.hint : "Profile complete"}</span>
            {next &&
              ("to" in next.action ? (
                <Link to={next.action.to} className="link-accent">
                  {next.action.label} &rarr;
                </Link>
              ) : (
                <button className="link-accent" onClick={() => setRequestOpen(true)}>
                  {next.action.label} &rarr;
                </button>
              ))}
          </div>
        </article>

        <article className="card tip">
          <span className="tip-icon">
            <Icon name="sparkle" />
          </span>
          <div>
            <h3>Aim for three</h3>
            <p>
              Most employers ask for three references. Having them on file means no scrambling
              later.
            </p>
          </div>
        </article>
      </section>

      <RequestDialog open={requestOpen} onClose={() => setRequestOpen(false)} />
    </main>
  );
}
