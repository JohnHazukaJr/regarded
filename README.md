# Reguarded

Reference platform that eliminates the need for people to consistently ask for references.

Applicants request a dated reference from a former supervisor or coworker when they leave a job, then share it with future employers through a public profile link.

## Status

Being rebuilt as a React + Supabase app so accounts, references and profile links work across devices. The original static prototype lives in `legacy/` until every page is ported; open `legacy/login.html` to try it.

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
