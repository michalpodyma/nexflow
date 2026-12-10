/**
 * HRappka widget embed constants — shared by the client component that mounts
 * the widget and the server probe that checks whether it will serve offers
 * (EUR-4132). Kept separate from the probe so the client bundle does not pull
 * in server-only fetch code.
 */

export const HRAPPKA_WIDGET_KEY =
  process.env.NEXT_PUBLIC_HRAPPKA_WIDGET_KEY?.trim() ||
  "011002087bfee55a92bbc86db07773f2";

export const HRAPPKA_WIDGET_HOST = "https://app.hrappka.pl/";

export const HRAPPKA_WIDGET_SRC =
  "https://app.hrappka.pl/first/frontend/widget/dist/widget.js";

/**
 * Strings HRappka injects in place of offer HTML when it rejects the key.
 * The widget writes these straight into the page, so the client watchdog
 * matches on them too — not just the server probe.
 */
export const KEY_REJECTED_MARKERS = [
  "invalid configuration",
  "invalid key provided",
  "nieprawidłowa konfiguracja",
  "nieprawidłowy klucz",
];
