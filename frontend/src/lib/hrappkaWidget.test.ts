import { classifyWidgetResponse } from "./hrappkaWidget";

/**
 * EUR-4132. A detector that only ever sees the broken case is untested, so
 * each of these asserts one classification — including the healthy branch,
 * which we cannot reach against the live endpoint while the key is rejected.
 */

// Recorded verbatim from app.hrappka.pl/first/widget on 2026-12-10 with our
// live integration key.
const LIVE_REJECTION =
  'hrcb ( {"html":"<h4>Invalid configuration.<\\/h4> <p>Invalid key provided (011002087bfee55a92bbc86db07773f2)<\\/p>"} )';

// Same endpoint, same day, with a deliberately fabricated key — byte-identical
// in shape, which is why the key itself cannot be validated from outside.
const FABRICATED_KEY_REJECTION =
  'hrcb ( {"html":"<h4>Invalid configuration.<\\/h4> <p>Invalid key provided (deadbeefdeadbeefdeadbeefdeadbeef)<\\/p>"} )';

// Shape of a working response: the widget injects `html` as the offer list.
const HEALTHY =
  'hrcb ( {"html":"<div class=\\"hr-offers\\"><div class=\\"hr-offer\\"><h3>Pracownik magazynowy<\\/h3><span>S\\u0142ubice<\\/span><a href=\\"#\\">Aplikuj<\\/a><\\/div><\\/div>"} )';

describe("classifyWidgetResponse", () => {
  it("flags our live key as rejected", () => {
    expect(classifyWidgetResponse(200, LIVE_REJECTION)).toEqual({
      healthy: false,
      reason: "key_rejected",
    });
  });

  it("flags a fabricated key as rejected", () => {
    expect(classifyWidgetResponse(200, FABRICATED_KEY_REJECTION)).toEqual({
      healthy: false,
      reason: "key_rejected",
    });
  });

  it("accepts a response that actually carries offer HTML", () => {
    expect(classifyWidgetResponse(200, HEALTHY)).toEqual({
      healthy: true,
      reason: "ok",
    });
  });

  it("catches a Polish-language rejection", () => {
    const body =
      'hrcb({"html":"<h4>Nieprawid\\u0142owa konfiguracja.<\\/h4> <p>Nieprawid\\u0142owy klucz<\\/p>"})';
    expect(classifyWidgetResponse(200, body).reason).toBe("key_rejected");
  });

  it("treats an empty payload as unhealthy rather than an empty board", () => {
    expect(classifyWidgetResponse(200, 'hrcb({"html":"   "})')).toEqual({
      healthy: false,
      reason: "empty_payload",
    });
  });

  it("fails closed on a body it cannot parse", () => {
    expect(classifyWidgetResponse(200, "<!doctype html><html></html>").healthy).toBe(
      false
    );
    expect(classifyWidgetResponse(200, "hrcb(not json)").reason).toBe(
      "unparseable"
    );
    expect(classifyWidgetResponse(200, 'hrcb({"other":1})').reason).toBe(
      "unparseable"
    );
  });

  it("fails closed on a non-200", () => {
    expect(classifyWidgetResponse(302, "").reason).toBe("http_error");
    expect(classifyWidgetResponse(500, HEALTHY).healthy).toBe(false);
  });
});
