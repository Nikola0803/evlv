"use client";

import { useCallback, useEffect, useState } from "react";

export interface CoaLot {
  label?: string;
  tested?: string;
  purity?: string;
  lab?: string;
  coaUrl: string;
  endotoxinUrl?: string;
  latest?: boolean;
}

interface ActiveDoc {
  title: string;
  url: string;
}

/**
 * Renders the product's published lot history, newest first. Each lot is one
 * row: the COA / purity record on the left and the endotoxin report on the
 * right. Opening a report shows the PDF in an in-page modal viewer (iframe)
 * rather than navigating away, with an "Open in new tab" fallback.
 */
export function CoaReportViewer({ lots }: { lots: CoaLot[] }) {
  const [active, setActive] = useState<ActiveDoc | null>(null);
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

  return (
    <>
      <div className="mt-4 space-y-6">
        {lots.map((lot, index) => {
          const purityTitle = `COA / purity record${lot.label ? ` — ${lot.label}` : ""}`;
          const endotoxinTitle = `Endotoxin report${lot.label ? ` — ${lot.label}` : ""}`;
          return (
            <div
              key={`${lot.coaUrl}-${lot.label ?? index}`}
              className={index > 0 ? "border-t border-stone pt-6" : undefined}
            >
              <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
                <b className="font-mono text-sm font-semibold text-charcoal">{lot.label ?? "Lot report"}</b>
                {lot.tested && <span className="text-xs text-soft-gray">{lot.tested}</span>}
                {lot.purity && <span className="text-xs font-semibold text-sage-deep">{lot.purity}</span>}
                {lot.latest && (
                  <span className="rounded-full bg-sage-deep px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-white">
                    Latest
                  </span>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setActive({ title: purityTitle, url: lot.coaUrl })}
                  className="rounded-xl border border-sage-deep/20 bg-white p-4 text-left transition hover:border-sage-deep hover:shadow-sm"
                >
                  <span className="flex items-center justify-between gap-3">
                    <b className="text-sm">COA / purity record</b>
                    <i className="ri-fullscreen-line text-sage-deep" />
                  </span>
                  <small className="mt-2 block leading-5 text-soft-gray">
                    Open the original record for its stated method, result, sample identification, and scope.
                  </small>
                </button>

                {lot.endotoxinUrl ? (
                  <button
                    type="button"
                    onClick={() => setActive({ title: endotoxinTitle, url: lot.endotoxinUrl! })}
                    className="rounded-xl border border-sage-deep/20 bg-[#f4f8f5] p-4 text-left transition hover:border-sage-deep hover:shadow-sm"
                  >
                    <span className="flex items-center justify-between gap-3">
                      <b className="text-sm">Endotoxin report</b>
                      <i className="ri-test-tube-line text-lg text-sage-deep" />
                    </span>
                    <small className="mt-2 block leading-5 text-soft-gray">
                      Published for this same lot. Read it as a separate analytical record.
                    </small>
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
            </div>
          );
        })}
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
