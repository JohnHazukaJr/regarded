export function profilePath(username: string) {
  return `/p/${username}`;
}

export function profileUrl(username: string) {
  return `${location.origin}${profilePath(username)}`;
}

// What we show people: the address without the protocol.
export function profileDisplayUrl(username: string) {
  return `${location.host}${profilePath(username)}`;
}
