import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import { signIn, signUp } from "../api/auth";
import { useAuth } from "../auth/useAuth";
import { field, useFormAction } from "../hooks/useFormAction";

export default function Login({ mode }: { mode: "signin" | "signup" }) {
  const { session } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [confirmEmail, setConfirmEmail] = useState("");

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

  if (session) return <Navigate to={from} replace />;

  if (confirmEmail) {
    return (
      <AuthCard>
        <div className="form">
          <h1>Check your email</h1>
          <p className="form-sub">
            We sent a confirmation link to <strong>{confirmEmail}</strong>. Open it to finish
            creating your account.
          </p>
        </div>
      </AuthCard>
    );
  }

  const isSignUp = mode === "signup";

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
        <label>
          Password
          <input
            type="password"
            name="password"
            required
            minLength={isSignUp ? 8 : undefined}
            autoComplete={isSignUp ? "new-password" : "current-password"}
          />
          {isSignUp && <span className="hint">At least 8 characters</span>}
        </label>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn-primary btn-block" disabled={pending}>
          {isSignUp ? "Create account" : "Sign in"}
        </button>

        {isSignUp ? (
          <p className="form-switch">
            Already have one? <Link to="/login">Sign in</Link>
          </p>
        ) : (
          <>
            <p className="form-switch">
              New here? <Link to="/signup">Create an account</Link>
            </p>
            <p className="form-switch">
              <Link to="/forgot-password">Forgot your password?</Link>
            </p>
          </>
        )}
      </form>
    </AuthCard>
  );
}
