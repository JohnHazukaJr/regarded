import { useEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Brand from "../components/Brand";
import Icon from "../components/Icon";
import { useAuth } from "../auth/useAuth";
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
          Verified by email, {formatDate(reference.responded_at)}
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
  } = useQuery({
    queryKey: ["public-profile", username.toLowerCase()],
    queryFn: () => getPublicProfile(username),
  });

  const isOwner = Boolean(profile && session?.user.id === profile.id);

  // Count once per profile per page load. The database skips the owner's own visits.
  useEffect(() => {
    if (profile && counted.current !== profile.username) {
      counted.current = profile.username;
      recordView(profile.username);
    }
  }, [profile]);

  useEffect(() => {
    document.title = profile ? `${profile.name} | Regarded` : "Regarded";
  }, [profile]);

  async function copyLink() {
    if (!profile) return;
    try {
      await navigator.clipboard.writeText(profileUrl(profile.username));
      toast("Profile link copied");
    } catch {
      toast("Couldn't copy. Your browser blocked clipboard access.");
    }
  }

  if (isPending) return null;

  if (isError || !profile) {
    return (
      <main className="sheet">
        <Brand />
        <div className="not-found">
          <h1>{isError ? "Couldn't load this profile" : "Profile not found"}</h1>
          <p>
            {isError
              ? "Check your connection and refresh the page."
              : "Check the link for typos. The person may have changed their profile address."}
          </p>
        </div>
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

      <main className="sheet">
        <header className="sheet-head">
          <Brand />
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
          Each reference was written by the person named and submitted through a private link sent
          to their email. The date is when they submitted it.
        </footer>
      </main>
    </>
  );
}
