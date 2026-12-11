import { useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import AuthCard from "../components/AuthCard";
import { FocusHeading, PageLoading } from "../components/PageState";
import { useAuth } from "../auth/useAuth";
import { getRequest, submitReference } from "../api/references";
import { relationshipLabels } from "../api/types";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useFormAction } from "../hooks/useFormAction";
import { firstName, formatDate } from "../lib/format";
import { REFERENCE_MAX, REFERENCE_MIN, referenceLength, referenceProblem } from "../lib/validation";

function Message({ title, children }: { title: string; children: ReactNode }) {
  return (
    <AuthCard wide>
      <div className="form">
        <FocusHeading>{title}</FocusHeading>
        <div className="form-sub">{children}</div>
      </div>
    </AuthCard>
  );
}

// Where a referee lands from the emailed link. No account needed.
export default function Respond() {
  useDocumentTitle("Write a reference");
  const { token = "" } = useParams();
  const { isDemo } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [body, setBody] = useState("");
  const [showProblem, setShowProblem] = useState(false);

  const {
    data: request,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["request", token],
    queryFn: () => getRequest(token),
  });

  const { onSubmit, pending, error } = useFormAction(async () => {
    const problem = referenceProblem(body);
    if (problem) {
      setShowProblem(true);
      return;
    }
    await submitReference(token, body);
    setSubmitted(true);
  });

  if (isPending) {
    return (
      <AuthCard wide>
        <PageLoading label="Opening the request" />
      </AuthCard>
    );
  }

  if (isError) {
    return (
      <Message title="Something went wrong">
        <p>Check your connection and try again.</p>
        <p className="form-foot-left">
          <button className="btn btn-secondary" onClick={() => refetch()}>
            Try again
          </button>
        </p>
      </Message>
    );
  }

  if (!request) {
    return (
      <Message title="This link doesn't work anymore">
        The request may have been canceled, or the link was copied incompletely. Ask the person who
        sent it for a new one.
      </Message>
    );
  }

  const owner = firstName(request.owner_name);
  // In a demo the visitor plays both sides, so give them a way back.
  const backToDemo = isDemo && request.is_demo && (
    <p className="form-foot-left">
      <Link to="/" className="btn">
        Back to the dashboard
      </Link>
    </p>
  );

  if (submitted) {
    return (
      <Message title="Thanks, that's submitted">
        <p>
          Your reference is now on {owner}'s profile, dated today. They can't edit what you wrote.
          You can close this page.
        </p>
        {backToDemo}
      </Message>
    );
  }

  if (request.status === "verified") {
    return (
      <Message title="You've already done this one">
        <p>
          You submitted a reference for {request.owner_name}
          {request.responded_at ? ` on ${formatDate(request.responded_at)}` : ""}. Thanks again.
        </p>
        {backToDemo}
      </Message>
    );
  }

  const role = relationshipLabels[request.relationship].toLowerCase();
  const length = referenceLength(body);
  const remaining = REFERENCE_MIN - length;
  const problem = showProblem ? referenceProblem(body) : null;

  return (
    <AuthCard wide>
      <form className="form" onSubmit={onSubmit}>
        {request.is_demo && (
          <p className="callout">
            Demo: you're playing {request.referee_name}. Write a few sentences and submit to see the
            reference land on {owner}'s profile.
          </p>
        )}
        <h1>{request.owner_name} asked you for a reference</h1>
        <p className="form-sub">
          They listed you as their {role} at {request.company}. What you write is dated and shown on
          their profile, so they won't need to ask you again.
        </p>

        {request.note && (
          <blockquote className="request-note">
            Note from {owner}: "{request.note}"
          </blockquote>
        )}

        <dl className="respond-who">
          <dt>Signed as</dt>
          <dd>
            {request.referee_name}, {owner}'s {role} at {request.company}
          </dd>
        </dl>

        <div className="field">
          <label htmlFor="reference-body">Your reference</label>
          <textarea
            id="reference-body"
            className="letter-input"
            name="body"
            rows={9}
            required
            maxLength={REFERENCE_MAX}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            aria-describedby="reference-hint"
            aria-invalid={problem ? true : undefined}
            placeholder="What did you work on together? What would a future employer want to know?"
          />
          <span className="hint" id="reference-hint" aria-live="polite">
            {problem ? (
              <span className="form-error">{problem}</span>
            ) : remaining > 0 ? (
              `${remaining} more characters needed`
            ) : (
              `${length.toLocaleString()} characters`
            )}
          </span>
        </div>
        <label className="checkbox">
          <input type="checkbox" name="confirm" required />
          <span>
            I worked with {owner} at {request.company}, and I wrote this reference myself.
          </span>
        </label>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn-block" disabled={pending}>
          {pending ? "Submitting…" : "Submit reference"}
        </button>
        <p className="hint">
          If the name or company is wrong, don't submit. Let {owner} know so they can send a new
          request.
        </p>
      </form>
    </AuthCard>
  );
}
