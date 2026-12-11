import { useEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Brand from "../components/Brand";
import Icon from "../components/Icon";
import { PageError, PageLoading } from "../components/PageState";
import { useAuth } from "../auth/useAuth";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useToast } from "../toast/useToast";
import { getPublicProfile } from "../api/profiles";
import { recordView } from "../api/views";
import { relationshipLabels, type PublicReference } from "../api/types";
import { firstName, formatDate, plural } from "../lib/format";
import { profileDisplayUrl, profileUrl } from "../lib/urls";

function Letter({ reference }: { reference: PublicReference }) {
  return (
    <article className="letter">
      <p className="letter-body">{reference.body}</p>
      <footer className="letter-sign">
        <p className="ref-name">{reference.referee_name}</p>
        <p className="ref-role">
          {relationshipLabels[reference.relationship]}, {reference.company}
        </p>
        <p className="ref-status verified">
          <Icon name="check" />
          Verified via @{reference.referee_domain}, {formatDate(reference.responded_at)}
        </p>
      </footer>
    </article>
  );
}

export default function PublicProfile() {
  const { username = "" } = useParams();
  const { session } = useAuth();
  const toast = useToast();
  const counted = useRef("");

  const {
    data: profile,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["public-profile", username.toLowerCase()],
    queryFn: () => getPublicProfile(username),
  });

  useDocumentTitle(profile ? `${profile.name}'s references` : null);

  const isOwner = Boolean(profile && session?.user.id === profile.id);

  // Count once per profile per page load. The database skips the owner's own visits.
  useEffect(() => {
    if (profile && counted.current !== profile.username) {
      counted.current = profile.username;
      recordView(profile.username);
    }
  }, [profile]);

  async function copyLink() {
    if (!profile) return;
    try {
      await navigator.clipboard.writeText(profileUrl(profile.username));
      toast("Profile link copied");
    } catch {
      toast("Couldn't copy. Your browser blocked clipboard access.", "error");
    }
  }

  if (isPending) {
    return (
      <main className="sheet" id="main">
        <Brand />
        <PageLoading label="Loading profile" />
      </main>
    );
  }

  if (isError || !profile) {
    return (
      <main className="sheet" id="main">
        <Brand />
        {isError ? (
          <PageError title="Couldn't load this profile" onRetry={() => refetch()} />
        ) : (
          <div className="not-found">
            <h1>Profile not found</h1>
            <p>
              Check the link for typos. The person may have changed their profile address.{" "}
              <Link to="/">What is Regarded?</Link>
            </p>
          </div>
        )}
      </main>
    );
  }

  const references = profile.references;
  const employers = new Set(references.map((r) => r.company.toLowerCase())).size;
  const subtitle = [profile.headline, profile.location].filter(Boolean).join(", ");

  return (
    <>
      {isOwner && (
        <div className="owner-bar">
          <div className="owner-bar-inner">
            <span>
              This is your public profile at <strong>{profileDisplayUrl(profile.username)}</strong>
            </span>
            <span className="owner-actions">
              <button className="btn-text" onClick={copyLink}>
                <Icon name="copy" />
                Copy link
              </button>
              <Link to="/">Back to dashboard</Link>
            </span>
          </div>
        </div>
      )}

      <main className="sheet" id="main">
        <header className="sheet-head">
          <div className="sheet-top">
            <Brand />
            {references.length > 0 && (
              <button className="btn-text print-hide" onClick={() => window.print()}>
                Print or save as PDF
              </button>
            )}
          </div>
          {profile.is_demo && (
            <p className="demo-tag">Demo profile. The references below are samples.</p>
          )}
          <h1>{profile.name}</h1>
          {subtitle && <p className="sheet-sub">{subtitle}</p>}
          {references.length > 0 && (
            <p className="sheet-summary">
              {plural(references.length, "verified reference")} from {plural(employers, "employer")}
            </p>
          )}
        </header>

        {references.length > 0 ? (
          <div className="letters">
            {references.map((reference) => (
              <Letter key={reference.id} reference={reference} />
            ))}
          </div>
        ) : (
          <p className="empty">
            {isOwner
              ? "No verified references yet. Once someone submits one, it shows up here."
              : `${firstName(profile.name)} hasn't added any verified references yet.`}
          </p>
        )}

        <footer className="sheet-foot">
          <p>
            Each reference was written by the person named, through a private link sent to their
            email address. The domain shown is the one that link went to. The date is when they
            submitted it, and {firstName(profile.name)} can't edit what they wrote.
          </p>
          <p className="print-hide">
            <Link to="/">What is Regarded?</Link> · <Link to="/privacy">Privacy</Link>
          </p>
          <p className="print-only">
            {profileDisplayUrl(profile.username)}, printed {formatDate(new Date().toISOString())}
          </p>
        </footer>
      </main>
    </>
  );
}
