"use client";

import { useState } from "react";

/**
 * The value while there is one, and the last one after it goes.
 *
 * A drawer whose content is "the selected outlet" loses that outlet the
 * moment it is asked to close, but base-ui keeps the panel on screen for
 * its exit. Without this, the panel would slide out empty. Callers pass
 * the selection; `open` stays `selection !== null`; the content reads
 * from what this returns.
 *
 * `key` says when a new value is a different one (an id), so a value
 * rebuilt on every render does not set state on every render.
 */
export function useLastPresent<T>(value: T | null | undefined, key: (v: T) => unknown = (v) => v): T | null {
  const [held, setHeld] = useState<T | null>(value ?? null);
  if (value != null && (held === null || key(held) !== key(value))) setHeld(value);
  return value ?? held;
}
