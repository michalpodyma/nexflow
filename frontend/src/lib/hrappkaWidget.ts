/**
 * HRappka recruitment-widget health probe (EUR-4132).
 *
 * The public job board at /[locale]/oferty embeds HRappka's native widget.js,
 * which fetches its offer HTML over JSONP from
 *   app.hrappka.pl/first/widget?k=<key>&customHost=0&callback=<cb>
 *
 * When the integration key is deactivated or rotated, that endpoint still
 * answers 200 but returns an error body, and the widget happily injects it —
 * so visitors saw the literal string "Invalid configuration. Invalid key
 * provided (...)" where the job list should be. Verified 2026-12-10: our live
 * key returns byte-identical output to a fabricated key, i.e. the endpoint
 * cannot tell us apart from a key that never existed.
 *
 * We therefore probe the same endpoint server-side before rendering, and fall
 * back to a locally-held list of current openings when it is not serving
 * offers. The probe FAILS CLOSED: anything we cannot positively confirm as
 * offer HTML renders the fallback, because the fallback always carries a
 * working apply path while the widget may not.
 */

import {
  HRAPPKA_WIDGET_KEY,
  KEY_REJECTED_MARKERS,
} from "./hrappkaWidgetConfig";

export type WidgetHealthReason =
  | "ok"
  | "key_rejected"
  | "empty_payload"
  | "unparseable"
  | "http_error"
  | "unreachable";

export interface WidgetHealth {
  /** true only when the endpoint positively returned offer HTML. */
  healthy: boolean;
  reason: WidgetHealthReason;
}

function probeUrl(key: string): string {
  const params = new URLSearchParams({
    k: key,
    customHost: "0",
    callback: "hrcb",
  });
  return `https://app.hrappka.pl/first/widget?${params.toString()}`;
}

/**
 * Classify a raw response from the widget endpoint.
 *
 * Pure and exported so the detector can be exercised against both a rejected
 * and a healthy payload without a live account (see scripts/check-hrappka-widget.mjs).
 */
export function classifyWidgetResponse(
  status: number,
  body: string
): WidgetHealth {
  if (status !== 200) return { healthy: false, reason: "http_error" };

  // JSONP: hrcb ( {"html":"..."} ) — tolerate whitespace around the parens.
  const match = body.match(/^[^(]*\(([\s\S]*)\)\s*;?\s*$/);
  if (!match) return { healthy: false, reason: "unparseable" };

  let html: unknown;
  try {
    html = (JSON.parse(match[1]!) as { html?: unknown }).html;
  } catch {
    return { healthy: false, reason: "unparseable" };
  }

  if (typeof html !== "string") return { healthy: false, reason: "unparseable" };

  const lowered = html.toLowerCase();
  if (KEY_REJECTED_MARKERS.some((m) => lowered.includes(m))) {
    return { healthy: false, reason: "key_rejected" };
  }

  // An offer list always carries markup; a bare/whitespace payload means the
  // widget would render an empty box.
  if (html.replace(/<[^>]*>/g, "").trim().length === 0 && !html.includes("<")) {
    return { healthy: false, reason: "empty_payload" };
  }
  if (html.trim().length === 0) return { healthy: false, reason: "empty_payload" };

  return { healthy: true, reason: "ok" };
}

/**
 * Probe the live widget endpoint. Cached for 5 minutes so a vendor fix shows
 * up quickly without probing on every request.
 */
export async function getWidgetHealth(
  key: string = HRAPPKA_WIDGET_KEY
): Promise<WidgetHealth> {
  try {
    const res = await fetch(probeUrl(key), {
      // Node/undici speaks HTTP/1.1 — app.hrappka.pl opens an h2 stream and
      // never answers it, so an h2 client would hang here.
      headers: { Accept: "*/*" },
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 300 },
    });
    const body = await res.text();
    return classifyWidgetResponse(res.status, body);
  } catch {
    return { healthy: false, reason: "unreachable" };
  }
}
