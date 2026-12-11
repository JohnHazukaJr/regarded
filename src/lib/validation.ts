// Mirrors the checks in the database so forms can explain a problem before
// the server rejects it.

// Same rule as job_references.referee_email: something@something.tld
export const EMAIL_PATTERN = "[^@\\s]+@[^@\\s]+\\.[^@\\s]+";
const emailRegex = new RegExp(`^${EMAIL_PATTERN}$`);

export function isValidEmail(value: string): boolean {
  return emailRegex.test(value.trim());
}

export const REFERENCE_MIN = 80;
export const REFERENCE_MAX = 3000;

// Counted the way the server counts it: after trimming.
export function referenceLength(body: string): number {
  return body.trim().length;
}

export function referenceProblem(body: string): string | null {
  const length = referenceLength(body);
  if (length < REFERENCE_MIN) {
    const missing = REFERENCE_MIN - length;
    return `Add ${missing} more character${missing === 1 ? "" : "s"}. A few specific sentences help most.`;
  }
  if (length > REFERENCE_MAX) return `Keep it under ${REFERENCE_MAX.toLocaleString()} characters.`;
  return null;
}
