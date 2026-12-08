import type { Choice } from "../../../data/schema";
import type { ChoiceReason } from "../../logic/choiceReason";
import type { ChoiceMark } from "../../logic/grade";
import type { Tone } from "../../logic/keywords";
import { BUBBLE_STYLE, CARD_STYLE, isCheckMark, isPressed, markAnimation, markLabel } from "../../logic/choiceStyle";
import { cx } from "../../lib/cx";
import { ChoiceReasonView } from "./ChoiceReasonView";
import { Marked } from "./Marked";
import { CheckIcon, XIcon } from "../ui/icons";
import { ZoomImage } from "./ZoomImage";

type ChoiceCardProps = {
  choice: Choice;
  /** 확인 뒤 보기 바로 아래에 붙는 해설: 오답이면 왜 틀렸는지(글 한 줄), 정답이면 정답 이유(제목 + 여러 줄) */
  reason?: ChoiceReason;
  /** 이 보기 글에 칠할 키워드 (확인 뒤에만 준다) */
  marks?: readonly string[];
  /** 정답 보기는 노란색(hl), 오답 보기는 빨간색(bad) */
  tone?: Tone;
  /** 해설 줄에서 노란색으로 칠할 문제 글 키워드 */
  stemKeys?: readonly string[];
  mark: ChoiceMark;
  onClick?: () => void;
  disabled?: boolean;
  fun?: boolean;
  multi?: boolean;
};

/** 동그라미 안: 맞음 ✓ / 틀림 ✕ / 라벨 */
const BubbleContent = ({ label, mark, fun }: { label: string; mark: ChoiceMark; fun?: boolean }) => {
  if (isCheckMark(mark)) return <CheckIcon className="size-5" draw={fun} />;
  if (mark === "wrong") return <XIcon className="size-5" />;
  return <>{label}</>;
};

/** 왼쪽 동그라미: 라벨(A·B…) 또는 맞음/틀림 아이콘 */
const ChoiceBubble = ({ label, mark, fun }: { label: string; mark: ChoiceMark; fun?: boolean }) => (
  <span className={cx("grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold", BUBBLE_STYLE[mark])} aria-hidden>
    <BubbleContent label={label} mark={mark} fun={fun} />
  </span>
);

/** 보기 글과 코드 (정답 보기는 노란, 오답 보기는 빨간 형광펜) */
const ChoiceBody = ({ choice, marks, tone }: { choice: Choice; marks?: readonly string[]; tone: Tone }) => {
  const hl = tone === "hl" ? marks : undefined;
  const bad = tone === "bad" ? marks : undefined;
  return (
    <>
      {choice.text && (
        <span className="block leading-relaxed">
          <Marked text={choice.text} marks={hl} bad={bad} />
        </span>
      )}
      {choice.code && (
        <pre className="mt-0.5 rounded-lg bg-bg p-2.5 font-mono text-[11.5px] leading-snug whitespace-pre-wrap [overflow-wrap:anywhere] text-ink">
          <code>
            <Marked text={choice.code} marks={hl} bad={bad} />
          </code>
        </pre>
      )}
    </>
  );
};

/** "✓ C 맞힘" 같은 상태 글자 (색만으로 구분하지 않도록) */
const ChoiceTag = ({ label, mark, multi }: { label: string; mark: ChoiceMark; multi?: boolean }) => {
  const tag = markLabel(mark, multi);
  if (!tag) return null;
  const wrong = mark === "wrong";
  return (
    <span className={cx("mt-1.5 inline-flex items-center gap-1 text-xs font-bold", wrong ? "text-bad-ink" : "text-ok-ink")}>
      {wrong ? "✕" : "✓"} {label} {tag}
    </span>
  );
};

/**
 * 보기 카드. 카드 전체가 눌린다.
 * fun=true (한 문제씩·유형별·오답노트)면 맞았을 때 통통, 틀렸을 때 흔들림, 정답 보기 반짝임.
 */
export const ChoiceCard = ({ choice, mark, onClick, disabled, fun, multi, reason, marks, tone = "hl", stemKeys }: ChoiceCardProps) => (
  <div>
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={isPressed(mark)}
      data-mark={mark}
      className={cx(
        "group flex w-full items-start gap-3 rounded-card p-card text-left transition-[background-color,box-shadow] duration-150 disabled:cursor-default",
        "min-h-tap border-[3px] border-transparent",
        CARD_STYLE[mark],
        markAnimation(mark, fun),
      )}
    >
      <ChoiceBubble label={choice.label} mark={mark} fun={fun} />
      <span className="min-w-0 flex-1">
        <span className="sr-only">{choice.label}. </span>
        <ChoiceBody choice={choice} marks={marks} tone={tone} />
        <ChoiceTag label={choice.label} mark={mark} multi={multi} />
        <ChoiceReasonView reason={reason} mark={mark} tone={tone} marks={marks} stemKeys={stemKeys} />
      </span>
    </button>
    {choice.image && <ZoomImage src={choice.image} alt={`보기 ${choice.label} 원본 그림`} className="mt-1.5 pl-11" />}
  </div>
);
