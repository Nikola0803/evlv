/**
 * Dec 9 2026 (Nikola): the Australian site ships same day from Sydney.
 * One place for the AU dispatch promise so every page says the same thing.
 * Change the cutoff here (or with NEXT_PUBLIC_AU_DISPATCH_CUTOFF) and the
 * announcement bar, home page, product pages, FAQ and shipping policy follow.
 */
export const AU_DISPATCH_CUTOFF = process.env.NEXT_PUBLIC_AU_DISPATCH_CUTOFF || "2 PM";

/** "2 PM Sydney time": Sydney time covers AEST and AEDT without naming either. */
export const AU_CUTOFF_LABEL = `${AU_DISPATCH_CUTOFF} Sydney time`;

/** Dec 9 2026 (Nikola): hero must clearly state 24-hour delivery in Australia. */
export const AU_24H = "24-hour delivery across Australia";

/** Short promise for bars, badges and trust rows. */
export const AU_SAME_DAY = "Same-day dispatch from Sydney";

/** One-line rule with the cutoff, for product pages and step cards. */
export const AU_SAME_DAY_RULE = `Order before ${AU_CUTOFF_LABEL} (Mon–Fri), ships same day from Sydney`;

/** Full sentence for FAQ and policy copy. */
export const AU_SAME_DAY_DETAIL = `In-stock orders confirmed before ${AU_CUTOFF_LABEL} on a business day (Monday to Friday, excluding NSW public holidays) are dispatched the same day from Sydney, with tracked delivery Australia-wide. Stock is already in Australia, so there is no international freight and no customs clearance.`;
