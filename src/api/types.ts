export interface Profile {
  id: string;
  username: string;
  name: string;
  headline: string;
  location: string;
  is_demo: boolean;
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
}

// What anyone can see at /p/:username. No referee emails or tokens.
export interface PublicReference {
  id: string;
  referee_name: string;
  // Domain of the address the request was sent to, e.g. "brightline.com".
  referee_domain: string;
  relationship: Relationship;
  company: string;
  body: string;
  responded_at: string;
}

export interface PublicProfile {
  id: string;
  username: string;
  name: string;
  headline: string;
  location: string;
  is_demo: boolean;
  references: PublicReference[];
}

// What a referee sees when they open their link.
export interface RequestInfo {
  owner_name: string;
  referee_name: string;
  relationship: Relationship;
  company: string;
  note: string;
  status: ReferenceStatus;
  responded_at: string | null;
  is_demo: boolean;
}
