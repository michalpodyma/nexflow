"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Script from "next/script";

import {
  HRAPPKA_WIDGET_HOST,
  HRAPPKA_WIDGET_KEY,
  HRAPPKA_WIDGET_SRC,
  KEY_REJECTED_MARKERS,
} from "@/lib/hrappkaWidgetConfig";

const LOCALE_TO_HRAPPKA_LANG: Record<string, string> = {
  pl: "pl",
  en: "en",
  de: "de",
  nl: "nl",
  ru: "ru",
  uk: "uk",
};

const TITLE_MAP: Record<string, Record<string, string>> = {
  de: {
    // compound/suffix variants — must appear before bare keys (longest-key sort handles runtime order)
    "Operator wózka widłowego (Holandia)": "Gabelstaplerfahrer (Niederlande)",
    "Pracownik magazynowy / produkcji": "Lager-/Produktionsmitarbeiter",
    "Pracownik magazynowy (Holandia)": "Lagermitarbeiter (Niederlande)",
    "Pracownik szklarni (kwiaty / warzywa)": "Gewächshausarbeiter (Blumen / Gemüse)",
    // base keys
    "Magazynier": "Lagerarbeiter",
    "Operator wózka widłowego": "Gabelstaplerfahrer",
    "Pracownik magazynowy": "Lagermitarbeiter",
    "Pracownik produkcji": "Produktionsmitarbeiter",
    "Pracownik szklarni": "Gewächshausarbeiter",
  },
  en: {
    "Operator wózka widłowego (Holandia)": "Forklift Operator (Netherlands)",
    "Pracownik magazynowy / produkcji": "Warehouse / Production Worker",
    "Pracownik magazynowy (Holandia)": "Warehouse Associate (Netherlands)",
    "Pracownik szklarni (kwiaty / warzywa)": "Greenhouse Worker (Flowers / Vegetables)",
    "Magazynier": "Warehouse Worker",
    "Operator wózka widłowego": "Forklift Operator",
    "Pracownik magazynowy": "Warehouse Associate",
    "Pracownik produkcji": "Production Worker",
    "Pracownik szklarni": "Greenhouse Worker",
  },
  nl: {
    "Operator wózka widłowego (Holandia)": "Heftruckchauffeur (Nederland)",
    "Pracownik magazynowy / produkcji": "Magazijn-/Productiemedewerker",
    "Pracownik magazynowy (Holandia)": "Magazijnwerker (Nederland)",
    "Pracownik szklarni (kwiaty / warzywa)": "Kassenwerker (Bloemen / Groenten)",
    "Magazynier": "Magazijnmedewerker",
    "Operator wózka widłowego": "Heftruckchauffeur",
    "Pracownik magazynowy": "Magazijnwerker",
    "Pracownik produkcji": "Productiemedewerker",
    "Pracownik szklarni": "Kassenwerker",
  },
};

type Props = {
  locale: string;
  /**
   * Rendered instead of the widget if HRappka rejects our key client-side or
   * the widget never paints (EUR-4132). Pass the same fallback the page uses
   * when the server probe already says the widget is down.
   */
  fallback?: ReactNode;
};

const WIDGET_SRC = HRAPPKA_WIDGET_SRC;
const WIDGET_KEY = HRAPPKA_WIDGET_KEY;
const WIDGET_HOST = HRAPPKA_WIDGET_HOST;

/**
 * How long to wait for the widget to put something in its container before
 * giving up on it. The widget normally paints well inside a second; a long
 * grace period avoids punishing slow connections.
 */
const WIDGET_RENDER_GRACE_MS = 12_000;

export function HRappkaWidget({ locale, fallback }: Props) {
  const lang = LOCALE_TO_HRAPPKA_LANG[locale] ?? "pl";
  const titleMap = TITLE_MAP[lang] ?? null;

  // EUR-4132: the widget injects HRappka's own error HTML on key rejection, so
  // a healthy server probe is not a guarantee. Watch what actually lands in
  // the container and swap in the fallback if it is an error or stays empty.
  const [widgetFailed, setWidgetFailed] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!fallback || widgetFailed) return;
    const container = containerRef.current;
    if (!container) return;

    function isRejection(el: HTMLElement) {
      const text = (el.textContent ?? "").toLowerCase();
      return KEY_REJECTED_MARKERS.some((m) => text.includes(m));
    }

    if (isRejection(container)) {
      setWidgetFailed(true);
      return;
    }

    const observer = new MutationObserver(() => {
      if (isRejection(container)) setWidgetFailed(true);
    });
    observer.observe(container, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    const graceTimer = window.setTimeout(() => {
      if (container.childElementCount === 0) setWidgetFailed(true);
    }, WIDGET_RENDER_GRACE_MS);

    return () => {
      observer.disconnect();
      window.clearTimeout(graceTimer);
    };
  }, [fallback, widgetFailed]);

  useEffect(() => {
    if (!titleMap || widgetFailed) return;
    const sortedKeys = Object.keys(titleMap).sort((a, b) => b.length - a.length);

    function replaceInNode(node: Node) {
      if (node.nodeType === 3) {
        const text = node.textContent ?? "";
        for (const pl of sortedKeys) {
          if (text.includes(pl)) {
            node.textContent = text.replace(pl, titleMap![pl]);
            break;
          }
        }
      } else {
        node.childNodes.forEach(replaceInNode);
      }
    }

    const container = containerRef.current;
    if (!container) return;

    replaceInNode(container);
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        Array.from(m.addedNodes).forEach(replaceInNode);
      }
    });
    observer.observe(container, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [titleMap, widgetFailed]);

  if (widgetFailed && fallback) {
    return <>{fallback}</>;
  }

  return (
    <>
      <Script
        src="https://code.jquery.com/jquery-3.7.1.min.js"
        strategy="beforeInteractive"
      />
      <Script
        key={`hrappka-widget-${lang}`}
        src={WIDGET_SRC}
        strategy="afterInteractive"
        data-l={lang}
        data-k={WIDGET_KEY}
        data-host={WIDGET_HOST}
        data-hide-language-select=""
      />
      <div
        ref={containerRef}
        className="hrappka-widget-container"
        data-k={WIDGET_KEY}
        data-host={WIDGET_HOST}
        style={{ minHeight: "100px" }}
      />
    </>
  );
}
