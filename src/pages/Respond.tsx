import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import AuthCard from "../components/AuthCard";
import { getRequest, submitReference } from "../api/references";
import { relationshipLabels } from "../api/types";
import { field, useFormAction } from "../hooks/useFormAction";
import { firstName, formatDate } from "../lib/format";

const MIN_LENGTH = 80;

function Message({ title, text }: { title: string; text: string }) {
  return (
    <AuthCard wide>
      <div className="form">
        <h1>{title}</h1>
        <p className="form-sub">{text}</p>
      </div>
    </AuthCard>
  );
}

// Where a referee lands from the emailed link. No account needed.
export default function Respond() {
  const { token = "" } = useParams();
  const [submitted, setSubmitted] = useState(false);
  const [length, setLength] = useState(0);

  const {
    data: request,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["request", token],
    queryFn: () => getRequest(token),
  });

  const { onSubmit, pending, error } = useFormAction(async (data) => {
    await submitReference(token, field(data, "name"), field(data, "body"));
    setSubmitted(true);
  });

  useEffect(() => {
    document.title = "Write a reference | Regarded";
  }, []);

  if (isPending) return null;
  if (isError)
    return <Message title="Something went wrong" text="Refresh the page to try again." />;

  if (!request) {
    return (
      <Message
        title="This link doesn't work anymore"
        text="The request may have been canceled, or the link was copied incompletely. Ask the person who sent it for a new one."
      />
    );
  }

  const owner = firstName(request.owner_name);

  if (submitted) {
    return (
      <Message
        title="Thanks, that's submitted"
        text={`Your reference is now on ${owner}'s profile. You can close this page.`}
      />
    );
  }

  if (request.status === "verified") {
    return (
      <Message
        title="You've already done this one"
        text={`You submitted a reference for ${request.owner_name}${
          request.responded_at ? ` on ${formatDate(request.responded_at)}` : ""
        }. Thanks again.`}
      />
    );
  }

  const role = relationshipLabels[request.relationship].toLowerCase();
  const remaining = MIN_LENGTH - length;

  return (
    <AuthCard wide>
      <form className="form" onSubmit={onSubmit}>
        <h1>{request.owner_name} asked you for a reference</h1>
        <p className="form-sub">
          They listed you as their {role} at {request.company}. What you write here is dated and
          shown on their profile, so they won't need to ask you again.
        </p>

        {request.note && (
          <blockquote className="request-note">
            Note from {owner}: "{request.note}"
          </blockquote>
        )}

        <label>
          Your name
          <input
            name="name"
            required
            maxLength={100}
            defaultValue={request.referee_name}
            autoComplete="name"
          />
          <span className="hint">Shown with your reference on their profile</span>
        </label>
        <label>
          Your reference
          <textarea
            className="letter-input"
            name="body"
            rows={9}
            required
            minLength={MIN_LENGTH}
            maxLength={3000}
            placeholder="What did you work on together? What would a future employer want to know?"
            onChange={(e) => setLength(e.target.value.trim().length)}
          />
          <span className="hint">
            {remaining > 0 ? `${remaining} more characters needed` : "\u00a0"}
          </span>
        </label>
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
          Submit reference
        </button>
      </form>
    </AuthCard>
  );
}
