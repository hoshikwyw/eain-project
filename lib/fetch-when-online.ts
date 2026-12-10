/**
 * fetch() that rides out a dropped connection: when the request cannot reach
 * the server at all (a network error, not an HTTP error), it waits until the
 * browser is back online, or a few seconds, and tries again, for up to two
 * minutes. Next's experimental.useOffline does this for page changes and
 * Server Actions; this covers the plain fetch calls a person waits on (photo
 * uploads, RSVP replies), so a moment without signal is not an error.
 *
 * Only for requests that are safe to send twice: an upload that never
 * arrived, or a reply the server answers the same way however often it gets it.
 */
const GIVE_UP_AFTER_MS = 2 * 60 * 1000;

function waitForConnection(ms: number): Promise<void> {
  return new Promise((resolve) => {
    const done = () => {
      window.removeEventListener("online", done);
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(done, ms);
    window.addEventListener("online", done);
  });
}

export async function fetchWhenOnline(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const started = Date.now();
  for (let attempt = 0; ; attempt++) {
    try {
      return await fetch(input, init);
    } catch (error) {
      // An aborted request was cancelled on purpose; anything past two minutes is a real failure.
      if ((error as Error)?.name === "AbortError" || Date.now() - started > GIVE_UP_AFTER_MS)
        throw error;
      // Wait for the "online" event when the browser knows it is offline, otherwise back off a little.
      await waitForConnection(navigator.onLine ? Math.min(1000 * 2 ** attempt, 5000) : 30_000);
    }
  }
}
