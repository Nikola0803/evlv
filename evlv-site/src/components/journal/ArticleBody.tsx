import Link from "next/link";
import type { ReactNode } from "react";

const INLINE = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(INLINE)) {
    const start = m.index ?? 0;
    if (start > last) out.push(text.slice(last, start));
    const key = `${keyPrefix}-${i++}`;
    if (m[1] !== undefined) {
      const href = m[2];
      const className = "font-medium text-charcoal underline decoration-copper/60 underline-offset-4 transition hover:decoration-copper";
      out.push(
        href.startsWith("/") ? (
          <Link key={key} href={href} className={className}>{m[1]}</Link>
        ) : (
          <a key={key} href={href} className={className} target="_blank" rel="noopener noreferrer">{m[1]}</a>
        ),
      );
    } else {
      out.push(<strong key={key} className="font-semibold text-charcoal">{m[3]}</strong>);
    }
    last = start + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Strip inline markup for plain-text uses such as structured data. */
export function plainText(text: string): string {
  return text.replace(INLINE, (_m, label?: string, _href?: string, bold?: string) => label ?? bold ?? "");
}

export function ArticleBody({ blocks }: { blocks: string[] }) {
  const nodes: ReactNode[] = [];
  let list: string[] = [];
  const flush = (key: string) => {
    if (list.length === 0) return;
    nodes.push(
      <ul key={key} className="list-disc space-y-2 pl-6 marker:text-copper">
        {list.map((item, j) => (
          <li key={j}>{renderInline(item, `${key}-${j}`)}</li>
        ))}
      </ul>,
    );
    list = [];
  };

  blocks.forEach((block, i) => {
    const key = `b${i}`;
    if (block.startsWith("- ")) {
      list.push(block.slice(2));
      return;
    }
    flush(`l${i}`);
    if (block.startsWith("### ")) {
      nodes.push(<h3 key={key} className="pt-2 font-display text-xl font-semibold text-charcoal md:text-2xl">{block.slice(4)}</h3>);
    } else if (block.startsWith("## ")) {
      nodes.push(<h2 key={key} className="pt-4 font-display text-2xl font-semibold text-charcoal md:text-3xl">{block.slice(3)}</h2>);
    } else {
      nodes.push(<p key={key}>{renderInline(block, key)}</p>);
    }
  });
  flush("l-end");
  return <>{nodes}</>;
}
