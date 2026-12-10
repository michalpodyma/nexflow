import Link from "next/link";
import { getTranslations } from "next-intl/server";

import {
  currentOpenings,
  OPENINGS_CONFIRMED_ON,
  type CurrentOpening,
} from "@/data/currentOpenings";

/**
 * Rendered in place of the HRappka widget when the vendor endpoint is not
 * serving offers (EUR-4132). Shows the openings we can stand behind plus a
 * working apply path that does not depend on HRappka — /aplikuj posts to
 * /api/candidate-intake (HubSpot + Resend + Blob), all independent of the ATS.
 *
 * Server component: no client JS, so it also renders for crawlers.
 */

const CONTACT_PHONE_DISPLAY = "+48 224 878 828";
const CONTACT_PHONE_HREF = "tel:+48224878828";
const CONTACT_EMAIL = "info@nexflow.work";

type Props = { locale: string };

export async function OpeningsFallback({ locale }: Props) {
  const t = await getTranslations({ locale, namespace: "JobsFallback" });

  const confirmedOn = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${OPENINGS_CONFIRMED_ON}T00:00:00Z`));

  return (
    <div className="space-y-8">
      <p className="text-sm text-gray-500">
        {t("confirmed_on", { date: confirmedOn })}
      </p>

      <div>
        <h2 className="text-2xl font-bold text-nexflow-navy">
          {t("openings_heading")}
        </h2>
        <p className="mt-2 text-gray-600 max-w-2xl leading-relaxed">
          {t("openings_desc")}
        </p>
      </div>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {currentOpenings.map((opening) => (
          <OpeningCard
            key={opening.id}
            opening={opening}
            applyHref={`/${locale}/aplikuj`}
            labels={{
              role: t(`role_${opening.roleKey}`),
              days: opening.daysKey ? t(`days_${opening.daysKey}`) : null,
              shiftUnspecified: t("shift_unspecified"),
              contract: t("contract"),
              rate: t("rate_note"),
              apply: t("apply_cta"),
            }}
          />
        ))}
      </ul>

      <div className="rounded-xl bg-white border border-gray-200 p-6 sm:p-8">
        <h3 className="text-lg font-semibold text-nexflow-navy">
          {t("other_roles_heading")}
        </h3>
        <p className="mt-2 text-gray-600 leading-relaxed">
          {t("other_roles_desc")}
        </p>
        <div className="mt-5 flex flex-col sm:flex-row gap-3">
          <Link
            href={`/${locale}/aplikuj`}
            className="inline-flex items-center justify-center rounded-lg bg-nexflow-cyan px-6 py-3 font-semibold text-white hover:opacity-90 transition-opacity"
          >
            {t("apply_cta")}
          </Link>
          <a
            href={CONTACT_PHONE_HREF}
            className="inline-flex items-center justify-center rounded-lg border border-nexflow-navy/20 px-6 py-3 font-semibold text-nexflow-navy hover:bg-gray-50 transition-colors"
          >
            {t("call_cta", { phone: CONTACT_PHONE_DISPLAY })}
          </a>
        </div>
        <p className="mt-4 text-sm text-gray-500">
          {t("email_prefix")}{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="text-nexflow-cyan hover:underline"
          >
            {CONTACT_EMAIL}
          </a>
        </p>
      </div>
    </div>
  );
}

type CardLabels = {
  role: string;
  days: string | null;
  shiftUnspecified: string;
  contract: string;
  rate: string;
  apply: string;
};

function OpeningCard({
  opening,
  applyHref,
  labels,
}: {
  opening: CurrentOpening;
  applyHref: string;
  labels: CardLabels;
}) {
  return (
    <li className="flex flex-col rounded-xl bg-white border border-gray-200 p-6 hover:border-nexflow-cyan/60 transition-colors">
      <h3 className="text-lg font-semibold text-nexflow-navy leading-snug">
        {labels.role}
      </h3>
      <p className="mt-1 text-gray-700">
        {opening.city}
        <span className="text-gray-400"> · {opening.region}</span>
      </p>

      <dl className="mt-4 space-y-1 text-sm text-gray-600 flex-1">
        <div>
          <dt className="sr-only">{labels.shiftUnspecified}</dt>
          <dd>
            {opening.hours
              ? opening.hours.join(" / ")
              : labels.shiftUnspecified}
            {labels.days ? ` · ${labels.days}` : ""}
          </dd>
        </div>
        <div>
          <dd>{labels.contract}</dd>
        </div>
        <div>
          <dd className="text-gray-500">{labels.rate}</dd>
        </div>
      </dl>

      <Link
        href={applyHref}
        className="mt-5 inline-flex items-center justify-center rounded-lg bg-nexflow-navy px-5 py-2.5 font-semibold text-white hover:opacity-90 transition-opacity"
      >
        {labels.apply}
      </Link>
    </li>
  );
}
