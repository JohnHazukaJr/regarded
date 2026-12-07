import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import { updatePassword } from "../api/auth";
import { useAuth } from "../auth/useAuth";
import { useToast } from "../toast/useToast";
import { useFormAction } from "../hooks/useFormAction";

// The emailed reset link signs the person in, then lands here to pick a new password.
export default function ResetPassword() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const { onSubmit, pending, error } = useFormAction(async (data) => {
    await updatePassword(String(data.get("password") ?? ""));
    toast("Password updated");
    navigate("/", { replace: true });
  });

  if (loading) return null;

  if (!session) {
    return (
      <AuthCard>
        <div className="form">
          <h1>This link has expired</h1>
          <p className="form-sub">Reset links only work once and for a limited time.</p>
          <p className="form-switch">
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
        <label>
          New password
          <input
            type="password"
            name="password"
            required
            minLength={8}
            autoComplete="new-password"
          />
          <span className="hint">At least 8 characters</span>
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn-primary btn-block" disabled={pending}>
          Save password
        </button>
      </form>
    </AuthCard>
  );
}
