"use client";

import { useCallback, useEffect, useState } from "react";

interface ReportDoc {
  title: string;
  url: string;
  note: string;
  accent?: boolean;
}

/**
 * Renders the published report cards. Opening a report shows the PDF inside an
 * in-page modal viewer (iframe) rather than navigating away to the raw file,
 * so the record can be reviewed without leaving the lot page. A direct
 * open/download link is kept as a fallback for browsers that cannot render the
 * PDF inline.
 */
export function CoaReportViewer({
  coaUrl,
  endotoxinUrl,
}: {
  coaUrl: string;
  endotoxinUrl?: string;
}) {
  const [active, setActive] = useState<ReportDoc | null>(null);

  const close = useCallback(() => setActive(null), []);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [active, close]);

  const purity: ReportDoc = {
    title: "COA / purity record",
    url: coaUrl,
    note: "Open the original record for its stated method, result, sample identification, and scope.",
  };
  const endotoxin: ReportDoc | null = endotoxinUrl
    ? {
        title: "Endotoxin report",
        url: endotoxinUrl,
        note: "Published for this same DPS lot. Read it as a separate analytical record.",
        accent: true,
      }
    : null;

  return (
    <>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setActive(purity)}
          className="rounded-xl border border-sage-deep/20 bg-white p-4 text-left transition hover:border-sage-deep hover:shadow-sm"
        >
          <span className="flex items-center justify-between gap-3">
            <b className="text-sm">{purity.title}</b>
            <i className="ri-fullscreen-line text-sage-deep" />
          </span>
          <small className="mt-2 block leading-5 text-soft-gray">{purity.note}</small>
        </button>

        {endotoxin ? (
          <button
            type="button"
            onClick={() => setActive(endotoxin)}
            className="rounded-xl border border-sage-deep/20 bg-[#f4f8f5] p-4 text-left transition hover:border-sage-deep hover:shadow-sm"
          >
            <span className="flex items-center justify-between gap-3">
              <b className="text-sm">{endotoxin.title}</b>
              <i className="ri-test-tube-line text-lg text-sage-deep" />
            </span>
            <small className="mt-2 block leading-5 text-soft-gray">{endotoxin.note}</small>
          </button>
        ) : (
          <div className="rounded-xl border border-stone bg-ivory-soft p-4">
            <span className="flex items-center justify-between gap-3">
              <b className="text-sm text-charcoal/65">Endotoxin report</b>
              <i className="ri-file-forbid-line text-charcoal/35" />
            </span>
            <small className="mt-2 block leading-5 text-soft-gray">
              No matching endotoxin report is currently published for this identified lot.
            </small>
          </div>
        )}
      </div>

      {active && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={close}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-charcoal/70 p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-stone bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-stone px-4 py-3">
              <b className="truncate text-sm text-charcoal">{active.title}</b>
              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={active.url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-stone px-3 py-1.5 text-xs font-semibold text-sage-deep transition hover:border-sage-deep hover:bg-sage-deep hover:text-white"
                >
                  Open in new tab
                </a>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close report viewer"
                  className="rounded-lg border border-stone px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-charcoal hover:text-charcoal"
                >
                  Close
                </button>
              </div>
            </div>
            <iframe src={active.url} title={active.title} className="h-full w-full flex-1 bg-[#f3f7f4]" />
            <p className="border-t border-stone px-4 py-2 text-[11px] leading-5 text-soft-gray">
              If the document does not load here, use &ldquo;Open in new tab&rdquo; above.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
