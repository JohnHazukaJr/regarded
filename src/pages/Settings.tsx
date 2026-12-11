import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ConfirmDialog from "../components/ConfirmDialog";
import { PageError, PageLoading } from "../components/PageState";
import { useAuth } from "../auth/useAuth";
import { useMyProfile, useUpdateProfile } from "../hooks/queries";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { field, useFormAction } from "../hooks/useFormAction";
import { useToast } from "../toast/useToast";
import { deleteAccountAndSignOut, signOut, updateEmail, updatePassword } from "../api/auth";
import { appDisplayUrl } from "../lib/urls";

function ProfileForm() {
  const { data: profile, isPending, refetch } = useMyProfile();
  const updateProfile = useUpdateProfile();
  const toast = useToast();

  const { onSubmit, pending, error } = useFormAction(async (data) => {
    await updateProfile.mutateAsync({
      name: field(data, "name"),
      headline: field(data, "headline"),
      location: field(data, "location"),
      username: field(data, "username").toLowerCase(),
    });
    toast("Profile saved");
  });

  return (
    <section className="settings-section" aria-labelledby="profile-title">
      <div className="settings-intro">
        <h2 id="profile-title">Profile</h2>
        <p>Shown at the top of your public profile.</p>
      </div>
      {isPending ? (
        <PageLoading />
      ) : !profile ? (
        <PageError title="Couldn't load your profile" onRetry={() => refetch()} />
      ) : (
        <form className="form" onSubmit={onSubmit}>
          <label>
            Full name
            <input
              name="name"
              required
              maxLength={100}
              defaultValue={profile.name}
              autoComplete="name"
            />
          </label>
          <label>
            Headline
            <input
              name="headline"
              maxLength={80}
              defaultValue={profile.headline}
              placeholder="e.g. Nursing student, or Retail store manager"
            />
          </label>
          <label>
            Location
            <input
              name="location"
              maxLength={60}
              defaultValue={profile.location}
              placeholder="City, State"
            />
          </label>
          <div className="field">
            <label htmlFor="username">Profile link</label>
            <span className="input-prefix">
              <span aria-hidden="true">{appDisplayUrl("/p/")}</span>
              <input
                id="username"
                name="username"
                required
                minLength={3}
                maxLength={30}
                pattern="[a-zA-Z0-9\-]+"
                title="Letters, numbers and dashes only"
                defaultValue={profile.username}
                aria-describedby="username-hint"
              />
            </span>
            <span className="hint" id="username-hint">
              Letters, numbers and dashes. Changing this breaks any link you've already sent out.
            </span>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="form-actions">
            <button type="submit" className="btn" disabled={pending}>
              {pending ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

function AccountForm() {
  const { session } = useAuth();
  const toast = useToast();

  const { onSubmit, pending, error } = useFormAction(async (data) => {
    const email = field(data, "email").toLowerCase();
    const password = String(data.get("password") ?? "");
    const done: string[] = [];

    try {
      if (email && email !== session?.user.email) {
        const waiting = await updateEmail(email);
        done.push(waiting ? `Check ${email} to confirm the change` : "Email updated");
      }
      if (password) {
        await updatePassword(password);
        done.push("Password updated");
      }
    } catch (err) {
      // Don't hide what already worked when a later step fails.
      const message = err instanceof Error ? err.message : "Something went wrong.";
      throw new Error(done.length ? `${done.join(". ")}, but: ${message}` : message, {
        cause: err,
      });
    }
    toast(done.join(". ") || "Nothing to change");
  });

  return (
    <section className="settings-section" aria-labelledby="signin-title">
      <div className="settings-intro">
        <h2 id="signin-title">Sign-in details</h2>
        <p>Only you see these.</p>
      </div>
      <form className="form" onSubmit={onSubmit}>
        <label>
          Email
          <input
            type="email"
            name="email"
            required
            defaultValue={session?.user.email}
            autoComplete="email"
          />
        </label>
        <div className="field">
          <label htmlFor="new-password">New password</label>
          <input
            id="new-password"
            type="password"
            name="password"
            minLength={8}
            autoComplete="new-password"
            aria-describedby="new-password-hint"
          />
          <span className="hint" id="new-password-hint">
            At least 8 characters. Leave blank to keep your current password.
          </span>
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="form-actions">
          <button type="submit" className="btn" disabled={pending}>
            {pending ? "Updating…" : "Update"}
          </button>
        </div>
      </form>
    </section>
  );
}

function DemoAccountNote() {
  return (
    <section className="settings-section" aria-labelledby="signin-title">
      <div className="settings-intro">
        <h2 id="signin-title">Sign-in details</h2>
        <p>Demo sandboxes don't have an email or password.</p>
      </div>
      <div className="callout">
        <p>
          This sandbox is deleted after three days. To keep real references, end the demo and{" "}
          <Link to="/signup">create a free account</Link>.
        </p>
      </div>
    </section>
  );
}

function AccountActions() {
  const { session, isDemo } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const email = session?.user.email ?? "";

  async function handleSignOut() {
    try {
      await signOut();
      navigate("/");
    } catch {
      toast("Couldn't sign out. Check your connection and try again.", "error");
    }
  }

  return (
    <section className="settings-section" aria-labelledby="account-title">
      <div className="settings-intro">
        <h2 id="account-title">Account</h2>
        <p>{isDemo ? "Leave the demo whenever you're done." : "Sign out or close your account."}</p>
      </div>
      <div>
        {!isDemo && (
          <div className="danger-row">
            <div>
              <h3>Sign out</h3>
              <p>You can sign back in with your email and password.</p>
            </div>
            <button className="btn btn-secondary" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        )}
        <div className="danger-row">
          <div>
            <h3>{isDemo ? "End demo" : "Delete account"}</h3>
            <p>
              {isDemo
                ? "Deletes this sandbox and its sample data."
                : "Removes your profile and every reference on it. This can't be undone."}
            </p>
          </div>
          <button className="btn btn-danger" onClick={() => setConfirmDelete(true)}>
            {isDemo ? "End demo" : "Delete account"}
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title={isDemo ? "End the demo?" : "Delete your account?"}
        confirmLabel={isDemo ? "End demo" : "Delete account"}
        danger
        requireText={isDemo ? undefined : email}
        onClose={() => setConfirmDelete(false)}
        onConfirm={async () => {
          try {
            await deleteAccountAndSignOut();
          } catch {
            throw new Error("Couldn't delete the account. Check your connection and try again.");
          }
          navigate("/");
        }}
      >
        {isDemo
          ? "Your sandbox and its sample references are deleted. You can start a fresh one any time."
          : 'Your profile, every reference on it and your view history are deleted right away. People you\'ve shared your link with will see "Profile not found".'}
      </ConfirmDialog>
    </section>
  );
}

export default function Settings() {
  useDocumentTitle("Settings");
  const { isDemo } = useAuth();

  return (
    <main className="page" id="main">
      <div className="page-head">
        <h1>Settings</h1>
      </div>
      <ProfileForm />
      {isDemo ? <DemoAccountNote /> : <AccountForm />}
      <AccountActions />
    </main>
  );
}
