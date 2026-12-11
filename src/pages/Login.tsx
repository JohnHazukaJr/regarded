import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import { FocusHeading } from "../components/PageState";
import { signIn, signUp, startDemo } from "../api/auth";
import { useAuth } from "../auth/useAuth";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { field, useFormAction } from "../hooks/useFormAction";
import { useToast } from "../toast/useToast";

export default function Login({ mode }: { mode: "signin" | "signup" }) {
  const isSignUp = mode === "signup";
  useDocumentTitle(isSignUp ? "Create an account" : "Sign in");

  const { session } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [confirmEmail, setConfirmEmail] = useState("");
  const [startingDemo, setStartingDemo] = useState(false);

  const from = (location.state as { from?: string } | null)?.from ?? "/";

  const { onSubmit, pending, error } = useFormAction(async (data) => {
    const email = field(data, "email");
    const password = String(data.get("password") ?? "");

    if (mode === "signin") {
      await signIn(email, password);
    } else {
      const { needsConfirmation } = await signUp(field(data, "name"), email, password);
      if (needsConfirmation) {
        setConfirmEmail(email);
        return;
      }
    }
    navigate(from, { replace: true });
  });

  async function tryDemo() {
    setStartingDemo(true);
    try {
      await startDemo();
      navigate("/", { replace: true });
    } catch (err) {
      toast(err instanceof Error ? err.message : "Couldn't start the demo.", "error");
      setStartingDemo(false);
    }
  }

  if (session) return <Navigate to={from} replace />;

  if (confirmEmail) {
    return (
      <AuthCard>
        <div className="form">
          <FocusHeading>Check your email</FocusHeading>
          <p className="form-sub">
            We sent a confirmation link to <strong>{confirmEmail}</strong>. Open it to finish
            creating your account.
          </p>
          <p className="form-foot">
            Wrong address?{" "}
            <Link to="/signup" onClick={() => setConfirmEmail("")}>
              Start over
            </Link>
            {" · "}
            <Link to="/login">Back to sign in</Link>
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <form className="form" onSubmit={onSubmit} key={mode}>
        <h1>{isSignUp ? "Create an account" : "Sign in"}</h1>
        <p className="form-sub">
          {isSignUp
            ? "Takes a minute. You can fill in the rest of your profile later."
            : "Get your references once, share them for good."}
        </p>

        {isSignUp && (
          <label>
            Full name
            <input type="text" name="name" required maxLength={100} autoComplete="name" />
          </label>
        )}
        <label>
          Email
          <input type="email" name="email" required autoComplete="email" />
        </label>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            name="password"
            required
            minLength={isSignUp ? 8 : undefined}
            autoComplete={isSignUp ? "new-password" : "current-password"}
            aria-describedby={isSignUp ? "password-hint" : undefined}
          />
          {isSignUp && (
            <span className="hint" id="password-hint">
              At least 8 characters
            </span>
          )}
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-block" disabled={pending}>
          {pending ? "One moment…" : isSignUp ? "Create account" : "Sign in"}
        </button>

        {isSignUp ? (
          <p className="form-foot">
            Already have one? <Link to="/login">Sign in</Link>
          </p>
        ) : (
          <>
            <p className="form-foot">
              New here? <Link to="/signup">Create an account</Link>
            </p>
            <p className="form-foot">
              <Link to="/forgot-password">Forgot your password?</Link>
            </p>
          </>
        )}

        <div className="form-divider">
          <span>or</span>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-block"
          onClick={tryDemo}
          disabled={startingDemo}
        >
          {startingDemo ? "Setting up your demo…" : "Try the demo, no account needed"}
        </button>
      </form>
    </AuthCard>
  );
}
