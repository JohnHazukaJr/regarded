export interface Profile {
  id: string;
  username: string;
  name: string;
  headline: string;
  location: string;
}

export type Relationship = "manager" | "coworker" | "direct_report" | "client";
export type ReferenceStatus = "pending" | "verified";

export const relationshipLabels: Record<Relationship, string> = {
  manager: "Manager",
  coworker: "Coworker",
  direct_report: "Direct report",
  client: "Client",
};

// A reference as its owner sees it. The response token is never included.
export interface Reference {
  id: string;
  referee_name: string;
  referee_email: string;
  relationship: Relationship;
  company: string;
  note: string;
  status: ReferenceStatus;
  body: string | null;
  requested_at: string;
  responded_at: string | null;
  last_emailed_at: string | null;
}

export interface NewRequest {
  referee_name: string;
  referee_email: string;
  relationship: Relationship;
  company: string;
  note: string;
}

export interface ViewStats {
  last_30: number;
  prior_30: number;
  buckets: number[];
}
