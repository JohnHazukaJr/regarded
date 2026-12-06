# Reguarded

Reference platform that eliminates the need for people to consistently ask for references.

Applicants request a dated reference from a former supervisor or coworker when they leave a job, then share it with future employers through a public profile link.

## Project structure

```
reguarded/
├── index.html        # Dashboard (Overview page)
├── references.html   # List of verified and pending references
├── css/styles.css    # Styles
├── js/
│   ├── store.js      # Reference data, saved in localStorage
│   ├── ui.js         # Shared helpers and the request dialog
│   ├── main.js       # Overview page
│   └── references.js # My references page
└── assets/           # Images (concept mockup, logos)
```

## Run it

No build step. Open `index.html` in a browser, or use the VS Code Live Server extension.

References are saved in your browser's localStorage. To reset to the sample data, run `localStorage.removeItem("reguarded.references")` in the console.
