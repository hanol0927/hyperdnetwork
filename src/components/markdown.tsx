import type { ReactNode } from "react";

/**
 * 관리자 글(패치노트·이용 방법)용 최소 마크다운 렌더러.
 * HTML을 직접 삽입하지 않고 React 요소로만 만들기 때문에 스크립트 삽입이 불가능합니다.
 *
 * 지원: ## / ### 제목, - · * 목록, 1. 번호 목록, > 인용, **굵게**, `코드`, [텍스트](https://주소), 빈 줄 = 문단
 */

function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${i++}`;
    if (m[2]) out.push(<strong key={k} className="text-fg">{m[2]}</strong>);
    else if (m[3])
      out.push(
        <code key={k} className="rounded-[5px] bg-bg-subtle px-1.5 py-0.5 font-mono text-[0.92em] text-primary">
          {m[3]}
        </code>,
      );
    else if (m[4])
      out.push(
        <a
          key={k}
          href={m[5]}
          className="text-primary underline underline-offset-4"
          {...(m[5].startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {m[4]}
        </a>,
      );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Markdown({ source, className }: { source: string; className?: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let para: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let quote: string[] = [];

  const flush = () => {
    const k = `b${blocks.length}`;
    if (para.length) {
      blocks.push(
        <p key={k} className="text-fg-2">
          {para.flatMap((l, i) => (i ? [<br key={`${k}-br${i}`} />, ...inline(l, `${k}-${i}`)] : inline(l, `${k}-${i}`)))}
        </p>,
      );
      para = [];
    }
    if (list) {
      const L = list.ordered ? "ol" : "ul";
      blocks.push(
        <L key={`${k}l`} className={list.ordered ? "list-decimal pl-6 text-fg-2" : "list-disc pl-5 text-fg-2 marker:text-fg-3"}>
          {list.items.map((it, i) => (
            <li key={i} className="pl-1">
              {inline(it, `${k}l${i}`)}
            </li>
          ))}
        </L>,
      );
      list = null;
    }
    if (quote.length) {
      blocks.push(
        <blockquote key={`${k}q`} className="rounded-[8px] bg-bg-subtle px-4 py-3 text-fg-2">
          {quote.map((q, i) => (
            <p key={i}>{inline(q, `${k}q${i}`)}</p>
          ))}
        </blockquote>,
      );
      quote = [];
    }
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    const h = /^(#{2,3})\s+(.+)$/.exec(line);
    const ul = /^\s*[-*]\s+(.+)$/.exec(line);
    const ol = /^\s*\d+[.)]\s+(.+)$/.exec(line);
    const q = /^>\s?(.*)$/.exec(line);
    if (!line.trim()) {
      flush();
    } else if (h) {
      flush();
      const k = `h${blocks.length}`;
      blocks.push(
        h[1].length === 2 ? (
          <h3 key={k} className="pt-2 text-[18px] text-fg">
            {inline(h[2], k)}
          </h3>
        ) : (
          <h4 key={k} className="pt-1 text-[16px] text-fg">
            {inline(h[2], k)}
          </h4>
        ),
      );
    } else if (ul || ol) {
      const ordered = Boolean(ol);
      if (para.length || quote.length || (list && list.ordered !== ordered)) flush();
      if (!list) list = { ordered, items: [] };
      list.items.push((ul ?? ol)![1]);
    } else if (q) {
      if (para.length || list) flush();
      quote.push(q[1]);
    } else {
      if (list || quote.length) flush();
      para.push(line);
    }
  }
  flush();

  return <div className={className ?? "flex flex-col gap-3 leading-[1.8]"}>{blocks}</div>;
}
