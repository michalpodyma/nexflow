import type { Metadata } from "next";
import Script from "next/script";
import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { HRappkaWidget } from "@/components/jobs/HRappkaWidget";
import { OpeningsFallback } from "@/components/jobs/OpeningsFallback";
import { getWidgetHealth } from "@/lib/hrappkaWidget";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "JobsPage" });
  return {
    title: t("meta_title"),
    description: t("meta_desc"),
    alternates: {
      canonical: `https://nexflow.work/${locale}/oferty`,
      languages: {
        "x-default": "https://nexflow.work/pl/oferty",
        pl: "https://nexflow.work/pl/oferty",
        en: "https://nexflow.work/en/oferty",
        de: "https://nexflow.work/de/oferty",
        nl: "https://nexflow.work/nl/oferty",
        ru: "https://nexflow.work/ru/oferty",
        uk: "https://nexflow.work/uk/oferty",
      },
    },
    openGraph: {
      title: t("meta_title"),
      description: t("meta_desc"),
      url: `https://nexflow.work/${locale}/oferty`,
      type: "website",
    },
  };
}

// Static EmployerAggregateOffer schema — individual JobPosting schemas are
// rendered dynamically by the HRappka widget on the client.
const hiringOrgSchema = {
  "@context": "https://schema.org",
  "@type": "EmploymentAgency",
  name: "Nexflow",
  url: "https://nexflow.work",
  logo: "https://nexflow.work/nexflow-logo-email.svg",
  description:
    "Agencja pracy tymczasowej specjalizująca się w rekrutacji do logistyki i magazynów w Polsce i Niemczech.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "ul. Wojska Polskiego 170",
    postalCode: "69-100",
    addressLocality: "Słubice",
    addressCountry: "PL",
  },
  location: [
    {
      "@type": "LocalBusiness",
      name: "Nexflow Słubice (siedziba główna)",
      address: {
        "@type": "PostalAddress",
        streetAddress: "ul. Wojska Polskiego 170",
        postalCode: "69-100",
        addressLocality: "Słubice",
        addressCountry: "PL",
      },
    },
    {
      "@type": "LocalBusiness",
      name: "Nexflow Wrocław",
      address: {
        "@type": "PostalAddress",
        streetAddress: "ul. Kobierzycka 3/10",
        postalCode: "52-315",
        addressLocality: "Wrocław",
        addressCountry: "PL",
      },
    },
    {
      "@type": "LocalBusiness",
      name: "Nexflow Łódź",
      address: {
        "@type": "PostalAddress",
        streetAddress: "ul. Żeligowskiego 32/34, lok. 718",
        postalCode: "90-643",
        addressLocality: "Łódź",
        addressCountry: "PL",
      },
    },
  ],
};

export default async function JobsPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "JobsPage" });

  // EUR-4132: HRappka answers 200 with its own "Invalid configuration /
  // Invalid key provided" HTML when it rejects our integration key, and the
  // widget injects that straight into the page. Probe before rendering, and
  // fall back to openings we hold locally — the fallback always carries a
  // working apply path, so it is the safe default when the probe is unsure.
  const widgetHealth = await getWidgetHealth();
  const fallback = <OpeningsFallback locale={locale} />;

  return (
    <>
      <Script
        id="hiring-org-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(hiringOrgSchema) }}
      />
      <section className="bg-nexflow-navy text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-oferty.jpg"
            alt="Oferty pracy w logistyce — Nexflow"
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-nexflow-navy/65" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-nexflow-cyan text-sm font-semibold uppercase tracking-wider mb-3">
            {t("hero_tag")}
          </p>
          <h1 className="text-4xl md:text-5xl font-bold max-w-2xl leading-tight">
            {t("hero_heading")}
          </h1>
          <p className="mt-4 text-lg text-white/70 max-w-xl leading-relaxed">
            {t("hero_desc")}
          </p>
        </div>
      </section>
      <section className="py-12 bg-gray-50 min-h-[500px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {widgetHealth.healthy ? (
            <HRappkaWidget locale={locale} fallback={fallback} />
          ) : (
            fallback
          )}
        </div>
      </section>
    </>
  );
}
