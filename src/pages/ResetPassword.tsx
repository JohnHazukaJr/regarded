import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import { PageLoading } from "../components/PageState";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { updatePassword } from "../api/auth";
import { useAuth } from "../auth/useAuth";
import { useToast } from "../toast/useToast";
import { useFormAction } from "../hooks/useFormAction";

// The emailed reset link signs the person in, then lands here to pick a new password.
export default function ResetPassword() {
  useDocumentTitle("Choose a new password");
  const { session, loading } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const { onSubmit, pending, error } = useFormAction(async (data) => {
    await updatePassword(String(data.get("password") ?? ""));
    toast("Password updated");
    navigate("/", { replace: true });
  });

  if (loading) return <PageLoading />;

  if (!session) {
    return (
      <AuthCard>
        <div className="form">
          <h1>This link has expired</h1>
          <p className="form-sub">Reset links only work once and for a limited time.</p>
          <p className="form-foot">
            <Link to="/forgot-password">Send a new link</Link>
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <form className="form" onSubmit={onSubmit}>
        <h1>Choose a new password</h1>
        <p className="form-sub">For {session.user.email}</p>
        <div className="field">
          <label htmlFor="new-password">New password</label>
          <input
            id="new-password"
            type="password"
            name="password"
            required
            minLength={8}
            autoComplete="new-password"
            aria-describedby="new-password-hint"
          />
          <span className="hint" id="new-password-hint">
            At least 8 characters
          </span>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn-block" disabled={pending}>
          {pending ? "Saving…" : "Save password"}
        </button>
      </form>
    </AuthCard>
  );
}
