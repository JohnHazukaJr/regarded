// The app can be served from a subfolder (GitHub Pages serves it at
// /<repo>/), so every absolute link goes through these helpers.
// BASE_URL comes from Vite's `base` and always ends with a slash.
export const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, "");

// Full address for an in-app path, e.g. appUrl("/settings").
export function appUrl(path: string) {
  return `${location.origin}${BASE_PATH}${path}`;
}

// What we show people: the address without the protocol.
export function appDisplayUrl(path: string) {
  return `${location.host}${BASE_PATH}${path}`;
}

export function profilePath(username: string) {
  return `/p/${username}`;
}

export function profileUrl(username: string) {
  return appUrl(profilePath(username));
}

export function profileDisplayUrl(username: string) {
  return appDisplayUrl(profilePath(username));
}

export function requestPath(token: string) {
  return `/r/${token}`;
}
