// Profile strength: each step is worth points toward 100%. The first step
// that isn't done is what the overview suggests doing next.

export const REFERENCE_GOAL = 3; // most employers ask for three

export type NextAction = { label: string; to: string } | { label: string; request: true };

export interface Step {
  done: boolean;
  points: number;
  hint: string;
  action: NextAction;
}

export interface StrengthInput {
  headline: string | null;
  location: string | null;
  verifiedCount: number;
}

export function profileSteps({ headline, location, verifiedCount }: StrengthInput): Step[] {
  const editProfile = { label: "Edit profile", to: "/settings" };

  const referenceStep = (n: number): Step => ({
    done: verifiedCount >= n,
    points: 25,
    hint:
      verifiedCount === 0
        ? "Request your first reference"
        : `Add ${REFERENCE_GOAL - verifiedCount} more verified reference${
            REFERENCE_GOAL - verifiedCount === 1 ? "" : "s"
          } to reach ${REFERENCE_GOAL}`,
    action: { label: "Request one", request: true },
  });

  return [
    {
      done: Boolean(headline?.trim()),
      points: 15,
      hint: "Add a headline so employers know what you do",
      action: editProfile,
    },
    {
      done: Boolean(location?.trim()),
      points: 10,
      hint: "Add where you're based",
      action: editProfile,
    },
    referenceStep(1),
    referenceStep(2),
    referenceStep(3),
  ];
}

export function profileStrength(input: StrengthInput) {
  const steps = profileSteps(input);
  const percent = steps.filter((s) => s.done).reduce((sum, s) => sum + s.points, 0);
  const next = steps.find((s) => !s.done) ?? null;

  const note =
    percent === 100
      ? "Your profile has everything employers usually ask for."
      : percent >= 60
        ? "You're close. One or two more steps."
        : "A few steps and your profile is ready to share.";

  return { percent, next, note };
}
