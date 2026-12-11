import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { useMyProfile, useUpdateProfile } from "../hooks/queries";
import { field, useFormAction } from "../hooks/useFormAction";
import { useToast } from "../toast/useToast";
import { deleteAccount } from "../api/profiles";
import { signOut, updateEmail, updatePassword } from "../api/auth";

function ProfileForm() {
  const { data: profile } = useMyProfile();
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

  if (!profile) return null;

  return (
    <section className="settings-section">
      <div className="settings-intro">
        <h2>Profile</h2>
        <p>Shown at the top of your public profile.</p>
      </div>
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
        <label>
          Profile link
          <span className="input-prefix">
            <span>{location.host}/p/</span>
            <input
              name="username"
              required
              minLength={3}
              maxLength={30}
              pattern="[a-zA-Z0-9\-]+"
              title="Letters, numbers and dashes only"
              defaultValue={profile.username}
            />
          </span>
          <span className="hint">Changing this breaks any link you've already sent out.</span>
        </label>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="form-actions">
          <button type="submit" className="btn" disabled={pending}>
            Save changes
          </button>
        </div>
      </form>
    </section>
  );
}

function AccountForm() {
  const { session } = useAuth();
  const toast = useToast();

  const { onSubmit, pending, error } = useFormAction(async (data) => {
    const email = field(data, "email").toLowerCase();
    const password = String(data.get("password") ?? "");
    const messages: string[] = [];

    if (email && email !== session?.user.email) {
      const waiting = await updateEmail(email);
      messages.push(waiting ? `Check ${email} to confirm the change` : "Email updated");
    }
    if (password) {
      await updatePassword(password);
      messages.push("Password updated");
    }
    toast(messages.join(". ") || "Nothing to change");
  });

  return (
    <section className="settings-section">
      <div className="settings-intro">
        <h2>Sign-in details</h2>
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
        <label>
          New password
          <input type="password" name="password" minLength={8} autoComplete="new-password" />
          <span className="hint">Leave blank to keep your current password</span>
        </label>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="form-actions">
          <button type="submit" className="btn" disabled={pending}>
            Update
          </button>
        </div>
      </form>
    </section>
  );
}

function AccountActions() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  async function handleSignOut() {
    await signOut();
    navigate("/login");
  }

  async function handleDelete() {
    const email = session?.user.email ?? "";
    const typed = prompt(
      `This deletes your account and every reference on it.\nType your email (${email}) to confirm.`,
    );
    if (typed === null) return;
    if (typed.trim().toLowerCase() !== email.toLowerCase()) {
      toast("Email didn't match. Nothing was deleted.");
      return;
    }
    try {
      await deleteAccount();
      await signOut();
      navigate("/login");
    } catch {
      toast("Couldn't delete the account. Try again.");
    }
  }

  return (
    <section className="settings-section">
      <div className="settings-intro">
        <h2>Account</h2>
      </div>
      <div>
        <div className="danger-row">
          <div>
            <h3>Sign out</h3>
            <p>You can sign back in with your email and password.</p>
          </div>
          <button className="btn btn-secondary" onClick={handleSignOut}>
            Sign out
          </button>
        </div>
        <div className="danger-row">
          <div>
            <h3>Delete account</h3>
            <p>Removes your profile and every reference on it. This can't be undone.</p>
          </div>
          <button className="btn btn-danger" onClick={handleDelete}>
            Delete account
          </button>
        </div>
      </div>
    </section>
  );
}

export default function Settings() {
  return (
    <main className="page">
      <div className="page-head">
        <h1>Settings</h1>
      </div>
      <ProfileForm />
      <AccountForm />
      <AccountActions />
    </main>
  );
}
