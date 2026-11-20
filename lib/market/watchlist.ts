/* The portal's binding of the watchlist (./core/watchlist.ts): the
   same functions, bound to the portal's market (./index.ts), plus the
   browser store the Watch controls share.

   ---------- storage ----------

   Same shape as the follow-up queue: one versioned key, this browser
   only, and the page says so rather than implying a server. */

import { marketContext as ctx } from "./index";
import * as core from "./core/watchlist";
import { adoptWatches, type Watch, type WatchScope } from "./core/watchlist";

export * from "./core/watchlist";

export const scopeLabel = (scope: WatchScope): string => core.scopeLabel(ctx, scope);

const KEY = "vemi.watchlist.v1";

/* A TINY EXTERNAL STORE, not per-component state — the same shape
   `settings.ts` uses for targets, and for a reason that shows up
   immediately here. A Watch control sits on the dashboard tiles, on the
   Performance tiles and on the Watchlist page at once. With the list
   held inside each hook, pinning a figure in one place left every other
   control on the same screen still saying "Watch". One store, one
   subscription, every control correct. */

let watches: Watch[] = [];
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeWatches(listener: () => void): () => void {
  listeners.add(listener);
  /* THE STORE HYDRATES ITSELF, on the first thing that subscribes to
     it, rather than waiting to be told by a component's effect.

     The effect-driven version did not work and the reason is worth
     recording: `subscribe` is called by React during commit, whereas a
     passive effect is scheduled afterwards, and this pane never got
     round to running the passive one — every Watch control stayed
     disabled and the Watchlist page sat on "Reading your watchlist…"
     indefinitely. Subscribing is the one moment React guarantees, so
     that is where the read belongs.

     The emit is deferred to a microtask because subscribe runs inside
     React's commit, and notifying synchronously from there would be
     telling React the store changed while it is still writing the DOM. */
  if (!hydrated) {
    hydrated = true;
    try {
      const raw = localStorage.getItem(KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed)) watches = adoptWatches(parsed as Watch[]);
    } catch {
      /* Private mode, cleared storage, a hand-edited value — an empty
         list is the honest answer and the page still works. */
    }
    queueMicrotask(emit);
  }
  return () => listeners.delete(listener);
}

/* The server has no localStorage and must always see the empty list, or
   the first client render disagrees with the HTML it is hydrating. The
   stored list arrives a tick later, through `hydrateWatches`. */
export function getWatches(): Watch[] {
  return watches;
}

export function watchesReady(): boolean {
  return hydrated;
}


/* Tests only: re-read storage from scratch. The store hydrates once
   per page, which is right in a browser and useless in a suite that
   needs to try several stored shapes. */
export function resetWatchesForTest(): void {
  hydrated = false;
  watches = [];
  const listener = () => {};
  const off = subscribeWatches(listener);
  off();
}

export function saveWatches(next: Watch[]): void {
  watches = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* Nothing to do; the session stays correct in memory. */
  }
  emit();
}

/* Suggestions on a first visit are offered once (./core/watchlist.ts). */
const OFFERED_KEY = "vemi.watchlist.suggested.v1";

export function suggestionsOffered(): boolean {
  try {
    return localStorage.getItem(OFFERED_KEY) !== null;
  } catch {
    return true;
  }
}

export function markSuggestionsOffered(): void {
  try {
    localStorage.setItem(OFFERED_KEY, new Date().toISOString());
  } catch {
    /* Without storage the offer simply repeats next visit. */
  }
}
