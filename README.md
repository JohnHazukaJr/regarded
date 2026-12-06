# Reguarded

Reference platform that eliminates the need for people to consistently ask for references.

Applicants request a dated reference from a former supervisor or coworker when they leave a job, then share it with future employers through a public profile link.

## Project structure

```
reguarded/
├── login.html        # Sign in / create account
├── index.html        # Dashboard (Overview)
├── references.html   # Your verified and pending references
├── profile.html      # Public profile, profile.html?u=<username>
├── respond.html      # Where a referee writes their reference
├── settings.html     # Edit profile, sign out, delete account
├── css/styles.css
├── js/
│   ├── store.js      # All data access (users, sessions, references)
│   ├── ui.js         # Shared helpers, page shell, request dialog
│   └── <page>.js     # One script per page
└── assets/           # Images (concept mockup, logos)
```

## Run it

No build step. Open `login.html` in a browser, or use the VS Code Live Server extension.

Create an account, or click "Look around with a demo account" to sign in as a sample user with some references already filled in.

## How a reference gets verified

1. You request a reference and get a link (`respond.html?u=...&r=...`), copied to your clipboard.
2. You send that link to the person.
3. They write the reference and confirm they worked with you. It shows up on your public profile with the date.

## Current limits

There's no server yet. Accounts and references are stored in the browser's localStorage, so they only exist on the device that created them, and request or profile links only work in that same browser. Passwords are hashed but not actually secure. `js/store.js` is the only file that touches storage, so moving to a real backend means replacing that file.
