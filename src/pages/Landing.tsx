import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Brand from "../components/Brand";
import Icon from "../components/Icon";
import { startDemo } from "../api/auth";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useToast } from "../toast/useToast";

const steps = [
  {
    title: "Ask once, when you leave",
    text: "Send a request to a manager or coworker while the work is fresh. They get a private link by email.",
  },
  {
    title: "They write it in a few minutes",
    text: "No account needed. What they write is dated and saved to your profile with a check mark.",
  },
  {
    title: "Share one link for good",
    text: "Put your profile link on applications. Employers read your references without chasing anyone down.",
  },
];

export default function Landing() {
  useDocumentTitle("References you only ask for once");
  const navigate = useNavigate();
  const toast = useToast();
  const [starting, setStarting] = useState(false);

  async function tryDemo() {
    setStarting(true);
    try {
      await startDemo();
      navigate("/");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Couldn't start the demo.", "error");
      setStarting(false);
    }
  }

  return (
    <div className="landing">
      <header className="landing-header">
        <Brand />
        <nav aria-label="Account">
          <Link to="/login">Sign in</Link>
          <Link to="/signup" className="btn btn-secondary">
            Create account
          </Link>
        </nav>
      </header>

      <main id="main">
        <section className="hero">
          <div className="hero-copy">
            <h1>Get a reference once. Share it for good.</h1>
            <p className="hero-sub">
              Every new job asks for references, and every time you have to track down old managers
              and hope they still remember you. Regarded keeps a dated, verified reference from each
              job on one profile you can link to.
            </p>
            <div className="hero-actions">
              <button className="btn btn-large" onClick={tryDemo} disabled={starting}>
                {starting ? "Setting up your demo…" : "Try the demo"}
              </button>
              <Link to="/signup" className="btn btn-secondary btn-large">
                Create a free account
              </Link>
            </div>
            <p className="hero-note">
              The demo needs no sign-up. You get a private sandbox with sample references.
            </p>
          </div>

          <figure className="hero-letter" aria-label="Example of a reference on a profile">
            <p className="letter-body">
              Ran our dispatch scheduling for two years and was the person everyone went to when a
              route fell apart. Calm under pressure, and trained the night shift on the new system
              without being asked. I'd hire them again.
            </p>
            <figcaption className="letter-sign">
              <p className="ref-name">Operations manager</p>
              <p className="ref-role">Manager, Northline Freight</p>
              <p className="ref-status verified">
                <Icon name="check" />
                Verified via @northlinefreight.com, Mar 4, 2026
              </p>
            </figcaption>
          </figure>
        </section>

        <section className="how" aria-labelledby="how-title">
          <h2 id="how-title">How it works</h2>
          <ol className="how-steps">
            {steps.map((step, i) => (
              <li key={step.title}>
                <span className="how-num" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="trust" aria-labelledby="trust-title">
          <h2 id="trust-title">Why employers can trust it</h2>
          <ul>
            <li>
              <strong>Written by the referee.</strong> Only the person who receives the private link
              can submit, and you can't answer your own request.
            </li>
            <li>
              <strong>Dated and unedited.</strong> You can remove a reference from your profile, but
              you can't change what someone wrote.
            </li>
            <li>
              <strong>Traceable.</strong> Each reference shows the email domain it came from, so a
              reader can check it matches the employer.
            </li>
          </ul>
        </section>
      </main>

      <footer className="landing-foot">
        <span>Regarded</span>
        <Link to="/privacy">Privacy</Link>
      </footer>
    </div>
  );
}
