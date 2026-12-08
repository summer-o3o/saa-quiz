import { cx } from "../../lib/cx";
import type { ChoiceMark } from "../../logic/grade";
import type { ChoiceReason, CorrectReason } from "../../logic/choiceReason";
import type { Tone } from "../../logic/keywords";
import { AnswerChips, BadChips } from "./KeyChips";
import { KeyRules, Marked } from "./Marked";

/** 오답 보기 아래: 빨간 키워드 칩 + "→ 왜 틀렸는지" 한 줄 */
const WrongReasonView = ({ text, mark, tone, marks, stemKeys }: { text: string; mark: ChoiceMark; tone: Tone; marks?: readonly string[]; stemKeys?: readonly string[] }) => (
  <span className={cx("mt-2 block border-t pt-2 text-[0.95rem] leading-relaxed", mark === "wrong" ? "border-bad/25 text-bad-ink" : "border-line text-ink-2")} data-why="wrong">
    {tone === "bad" && <BadChips keys={marks} text={text} />}
    → 
    <Marked text={text} marks={stemKeys} bad={tone === "bad" ? marks : undefined} />
  </span>
);

/** 정답 보기 아래: 제목 + 정답 키워드 칩 + 이유 줄들 + 🔑 외울 것 */
const CorrectReasonView = ({ reason }: { reason: CorrectReason }) => {
  const marks = reason.key?.marks ?? reason.marks;
  return (
    <span className="mt-2 block border-t border-ok/30 pt-2 text-[0.95rem] leading-relaxed text-ink" data-why="correct">
      <span className="block font-bold text-ok-ink">✓ {reason.title}</span>
      {reason.answers && <AnswerChips answers={reason.answers} text={reason.lines.join("\n")} />}
      {reason.lines.map((line, i) => (
        <span key={i} className="mt-1 block">
          <Marked text={line} marks={marks} />
        </span>
      ))}
      {reason.key && <KeyRules line={reason.key.line} className="mt-2 bg-bg/70" />}
    </span>
  );
};

/** 확인 뒤 보기 카드 아래에 붙는 해설: 오답이면 한 줄, 정답이면 이유 상자 */
export const ChoiceReasonView = ({ reason, ...rest }: { reason?: ChoiceReason; mark: ChoiceMark; tone: Tone; marks?: readonly string[]; stemKeys?: readonly string[] }) => {
  if (!reason) return null;
  return typeof reason === "string" ? <WrongReasonView text={reason} {...rest} /> : <CorrectReasonView reason={reason} />;
};
