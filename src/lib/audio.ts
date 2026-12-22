let shared: AudioContext | null = null;

/** The one audio context for the site. Call it from a tap or key press, or the browser keeps it silent. */
export function audioContext() {
  shared ??= new AudioContext();
  if (shared.state === "suspended") void shared.resume();
  return shared;
}
