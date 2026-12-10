/**
 * Openings we can stand behind without the ATS (EUR-4132).
 *
 * This is the fallback the public board renders when the HRappka widget is not
 * serving offers. It is deliberately SHORT: every entry below is backed by a
 * live client order recorded on our own board, not by the 2026-03/04 dataset in
 * `jobs.ts` (whose `validThrough` dates have all expired).
 *
 * Rules this file must keep:
 *  - NO client names. Client confidentiality is uncapped under at least one
 *    live agreement; openings are advertised by city and role only.
 *  - NO pay figures. Our published bill rates are not worker wages, the
 *    statutory hourly floor moves on 1 Jan 2027, and the wage level itself is
 *    still open on other issues. The board must decide what, if anything, to
 *    publish before a rate appears here.
 *  - NO shift or schedule claim that is not evidenced. `hours` is omitted
 *    rather than guessed.
 *  - Entries must be re-confirmed, not inherited. See
 *    work/EUR-4132/OPENINGS_PROVENANCE.md for the source of each line.
 */

/** Values accepted by the apply form's `preferred_position` field. */
export type OpeningPosition =
  | "warehouse_picker"
  | "forklift_operator"
  | "logistics_driver"
  | "other";

export type OpeningRoleKey = "warehouse" | "teamLeader" | "driver";

export interface CurrentOpening {
  id: string;
  roleKey: OpeningRoleKey;
  position: OpeningPosition;
  city: string;
  region: string;
  /** Literal clock hours from the client order. Omitted when not evidenced. */
  hours?: string[];
  /** i18n key for the working-week pattern; omitted when not evidenced. */
  daysKey?: "monSun" | "monFri";
}

/**
 * Date the list below was last confirmed against live client orders.
 * Rendered on the page — visitors should see how fresh this is.
 */
export const OPENINGS_CONFIRMED_ON = "2026-12-10";

export const currentOpenings: CurrentOpening[] = [
  {
    id: "slubice-warehouse",
    roleKey: "warehouse",
    position: "warehouse_picker",
    city: "Słubice",
    region: "lubuskie",
  },
  {
    id: "bielany-wroclawskie-warehouse",
    roleKey: "warehouse",
    position: "warehouse_picker",
    city: "Bielany Wrocławskie",
    region: "Wrocław / dolnośląskie",
    hours: ["08:00–19:30", "20:00–07:30"],
    daysKey: "monSun",
  },
  {
    id: "slubice-team-leader",
    roleKey: "teamLeader",
    position: "other",
    city: "Słubice",
    region: "lubuskie",
  },
  {
    id: "slubice-driver",
    roleKey: "driver",
    position: "logistics_driver",
    city: "Słubice",
    region: "lubuskie",
  },
];
