import { Link } from "react-router-dom";
import Brand from "../components/Brand";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function Privacy() {
  useDocumentTitle("Privacy");

  return (
    <main className="sheet prose" id="main">
      <Brand />
      <h1>Privacy</h1>
      <p className="muted">The short version, in plain language.</p>

      <h2>What we store</h2>
      <ul>
        <li>Your account: name, email address, and the profile details you add.</li>
        <li>
          For each reference request: the name and email address of the person you asked, your
          relationship, the company and your note.
        </li>
        <li>The reference they write and the date they submitted it.</li>
        <li>A count of visits to your public profile. We don't record who visited.</li>
      </ul>

      <h2>Who sees what</h2>
      <ul>
        <li>
          Your public profile shows your name, headline, location and verified references. For each
          reference it shows the writer's name and the domain of their email address (for example{" "}
          <em>@company.com</em>), never the full address.
        </li>
        <li>Referee email addresses are only visible to you and used only to send the request.</li>
        <li>Requests that haven't been answered are never public.</li>
      </ul>

      <h2>Email</h2>
      <p>
        When you request a reference, we send one email to the address you entered. You can resend
        it at most once a day. We don't add referees to any mailing list.
      </p>

      <h2>Deleting your data</h2>
      <p>
        You can remove any reference from your profile, or delete your account in Settings, which
        removes your profile, every reference on it and your view history right away. Demo sandboxes
        are deleted automatically after three days.
      </p>

      <p className="prose-back">
        <Link to="/">Back to Regarded</Link>
      </p>
    </main>
  );
}
