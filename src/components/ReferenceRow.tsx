import type { ReactNode } from "react";
import Icon from "./Icon";
import { relationshipLabels, type Reference } from "../api/types";
import { formatDate, initials } from "../lib/format";

interface Props {
  reference: Reference;
  clampBody?: boolean;
  actions?: ReactNode;
}

export default function ReferenceRow({ reference, clampBody = false, actions }: Props) {
  const isVerified = reference.status === "verified";

  return (
    <li className="ref-row">
      <div className="ref-main">
        <span className={`avatar${isVerified ? " verified" : ""}`} aria-hidden="true">
          {initials(reference.referee_name)}
        </span>
        <div>
          <p className="ref-name">{reference.referee_name}</p>
          <p className="ref-role">
            {relationshipLabels[reference.relationship]}, {reference.company}
          </p>
        </div>
      </div>

      <p className={`ref-status ${reference.status}`}>
        {isVerified && reference.responded_at ? (
          <>
            <Icon name="check" />
            Verified {formatDate(reference.responded_at)}
          </>
        ) : (
          `Waiting since ${formatDate(reference.requested_at)}`
        )}
      </p>

      {isVerified && reference.body && (
        <p className={`ref-body${clampBody ? " clamp" : ""}`}>{reference.body}</p>
      )}

      {actions && <div className="ref-actions">{actions}</div>}
    </li>
  );
}
