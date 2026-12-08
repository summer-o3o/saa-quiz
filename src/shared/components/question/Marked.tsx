import { Fragment } from "react";
import { cx } from "../../lib/cx";
import { markClassOf, splitBold, splitMarks } from "../../logic/keywords";

type MarkedProps = { text: string; marks?: readonly string[]; bad?: readonly string[] };

/** 한 조각 글에 형광펜 칠하기: marks는 노란색, bad는 빨간색 */
const Painted = ({ text, marks, bad }: MarkedProps) => {
  if (!marks?.length && !bad?.length) return <>{text}</>;
  return (
    <>
      {splitMarks({ text, marks: marks ?? [], bad: bad ?? [] }).map((p, i) =>
        p.mark ? (
          <mark key={i} className={markClassOf(p.mark)}>
            {p.text}
          </mark>
        ) : (
          <Fragment key={i}>{p.text}</Fragment>
        ),
      )}
    </>
  );
};

/**
 * 키워드 형광펜을 칠한 글. marks는 노란색, bad는 빨간색.
 * "**용어**" 표기는 굵게 (해설에서 용어 이름을 눈에 띄게).
 */
export const Marked = ({ text, marks, bad }: MarkedProps) => (
  <>
    {splitBold(text).map((p, i) =>
      p.bold ? (
        <b key={i} className="font-bold text-ink">
          <Painted text={p.text} marks={marks} bad={bad} />
        </b>
      ) : (
        <span key={i}>
          <Painted text={p.text} marks={marks} bad={bad} />
        </span>
      ),
    )}
  </>
);

/** 🔑 외울 것: "'이 말' 나오면 → 이거" 규칙 줄들 (줄바꿈으로 여러 개) */
export const KeyRules = ({ line, marks, className }: { line: string; marks?: readonly string[]; className?: string }) => (
  <span className={cx("block rounded-xl px-3 py-2 font-semibold", className)} data-key-line>
    <span className="mb-0.5 block text-xs font-bold text-muted">🔑 외울 것</span>
    {line.split("\n").map((l, i) => (
      <span key={i} className="block">
        <Marked text={l} marks={marks} />
      </span>
    ))}
  </span>
);
