import { Fragment, type ReactNode } from "react";

/**
 * Minimal markdown renderer for model output: headings, bold/italic/code,
 * bullet + numbered lists and pipe tables. Builds React elements only (no
 * innerHTML), so model text can't inject markup.
 */
function inline(text: string, key: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g).filter(Boolean);
  return parts.map((p, i) => {
    const k = `${key}-${i}`;
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={k}>{p.slice(2, -2)}</strong>;
    if (p.startsWith("`") && p.endsWith("`")) return <code key={k} style={{ background: "var(--surface-2)", padding: "1px 5px", borderRadius: 4, fontSize: "0.92em" }}>{p.slice(1, -1)}</code>;
    if (p.startsWith("*") && p.endsWith("*") && p.length > 2) return <em key={k}>{p.slice(1, -1)}</em>;
    return <Fragment key={k}>{p}</Fragment>;
  });
}

const isTableRow = (l: string) => /^\s*\|.*\|\s*$/.test(l);
const isDivider = (l: string) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);
const cells = (l: string) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

export default function Markdown({ text }: { text: string }) {
  const lines = text.replace(/\r/g, "").split("\n");
  const out: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const key = `b${i}`;

    if (!line.trim()) { i++; continue; }

    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      out.push(<hr key={key} style={{ border: 0, borderTop: "1px solid var(--border)", margin: "10px 0" }} />);
      i++;
      continue;
    }

    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      const size = h[1].length <= 2 ? 16 : h[1].length === 3 ? 15 : 14;
      out.push(<div key={key} style={{ fontWeight: 700, fontSize: size, color: "var(--text)", margin: "12px 0 4px" }}>{inline(h[2], key)}</div>);
      i++;
      continue;
    }

    if (isTableRow(line) && i + 1 < lines.length && isDivider(lines[i + 1])) {
      const head = cells(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && isTableRow(lines[i])) rows.push(cells(lines[i++]));
      out.push(
        <div key={key} style={{ overflowX: "auto", margin: "8px 0" }}>
          <table className="table" style={{ fontSize: 13 }}>
            <thead><tr>{head.map((c, j) => <th key={j} style={{ textAlign: "left" }}>{inline(c, `${key}h${j}`)}</th>)}</tr></thead>
            <tbody>{rows.map((r, ri) => <tr key={ri}>{r.map((c, j) => <td key={j}>{inline(c, `${key}r${ri}c${j}`)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      );
      continue;
    }

    if (/^\s*([-*•]|\d+[.)])\s+/.test(line)) {
      const ordered = /^\s*\d+[.)]/.test(line);
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*•]|\d+[.)])\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*([-*•]|\d+[.)])\s+/, ""));
        i++;
      }
      const ListTag = ordered ? "ol" : "ul";
      out.push(
        <ListTag key={key} style={{ margin: "4px 0", paddingLeft: 22 }}>
          {items.map((it, j) => <li key={j} style={{ margin: "2px 0" }}>{inline(it, `${key}-${j}`)}</li>)}
        </ListTag>
      );
      continue;
    }

    out.push(<p key={key} style={{ margin: "4px 0" }}>{inline(line, key)}</p>);
    i++;
  }

  return <div style={{ fontSize: 14, lineHeight: 1.6, color: "var(--text)" }}>{out}</div>;
}
