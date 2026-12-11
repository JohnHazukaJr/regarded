# Regarded

Reference platform that eliminates the need for people to consistently ask for references.

Applicants request a dated reference from a former supervisor or coworker when they leave a job, then share it with future employers through a public profile link.

## Status

React + Supabase app. Working: accounts, requesting references, the referee response page, public profiles, settings and profile view counts. Next up: emailing requests to referees, tests, CI and deployment.

## Development

Requires Node 20+.

```
npm install
cp .env.example .env.local   # then fill in your Supabase URL and anon key
npm run dev
```

| Command          | What it does                   |
| ---------------- | ------------------------------ |
| `npm run dev`    | Start the dev server           |
| `npm run build`  | Typecheck and build to `dist/` |
| `npm test`       | Unit tests (Vitest)            |
| `npm run lint`   | ESLint                         |
| `npm run format` | Prettier                       |
