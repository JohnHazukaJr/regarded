import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import { FocusHeading } from "../components/PageState";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { sendPasswordReset } from "../api/auth";
import { field, useFormAction } from "../hooks/useFormAction";

export default function ForgotPassword() {
  useDocumentTitle("Reset your password");
  const [sentTo, setSentTo] = useState("");

  const { onSubmit, pending, error } = useFormAction(async (data) => {
    const email = field(data, "email");
    await sendPasswordReset(email);
    setSentTo(email);
  });

  if (sentTo) {
    return (
      <AuthCard>
        <div className="form">
          <FocusHeading>Check your email</FocusHeading>
          <p className="form-sub">
            If there's an account for <strong>{sentTo}</strong>, a link to reset the password is on
            its way.
          </p>
          <p className="form-foot">
            <Link to="/login">Back to sign in</Link>
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <form className="form" onSubmit={onSubmit}>
        <h1>Reset your password</h1>
        <p className="form-sub">Enter the email you signed up with and we'll send you a link.</p>
        <label>
          Email
          <input type="email" name="email" required autoComplete="email" />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn-block" disabled={pending}>
          {pending ? "Sending…" : "Send reset link"}
        </button>
        <p className="form-foot">
          <Link to="/login">Back to sign in</Link>
        </p>
      </form>
    </AuthCard>
  );
}
