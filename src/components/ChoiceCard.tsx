import type { Choice } from "../data/schema";
import { ZoomImage } from "./ZoomImage";
import type { ChoiceMark } from "../logic/grade";
import { CheckIcon, XIcon } from "./ui";
import { cx } from "../lib/cx";

const STYLE: Record<ChoiceMark, string> = {
  none: "bg-surface hover:bg-surface-2",
  selected: "bg-primary-soft ring-[3px] ring-primary",
  correct: "bg-ok-soft ring-[3px] ring-ok",
  wrong: "bg-bad-soft ring-[3px] ring-bad",
  answer: "bg-bg ring-[3px] ring-ok",
  missed: "bg-bg !border-dashed !border-ok",
};

/** 색만으로 구분하지 않도록 상태마다 글자도 붙인다 */
const LABEL: Partial<Record<ChoiceMark, string>> = {
  correct: "정답",
  wrong: "내 선택 · 오답",
  answer: "정답",
  missed: "놓친 정답",
};
const LABEL_MULTI: Partial<Record<ChoiceMark, string>> = {
  correct: "맞힘",
  wrong: "잘못 고름",
  answer: "정답",
  missed: "놓친 정답",
};

/**
 * 보기 카드. 카드 전체가 눌린다.
 * fun=true (한 문제씩·하루 30·오답노트)면 맞았을 때 통통, 틀렸을 때 흔들림, 정답 보기 반짝임.
 */
export function ChoiceCard({
  choice,
  mark,
  onClick,
  disabled,
  fun,
  multi,
  reason,
}: {
  choice: Choice;
  /** 확인 뒤 이 보기가 왜 틀렸는지 (보기 바로 아래에 붙인다) */
  reason?: string;
  mark: ChoiceMark;
  onClick?: () => void;
  disabled?: boolean;
  fun?: boolean;
  multi?: boolean;
}) {
  const anim = fun
    ? mark === "correct"
      ? "animate-pop"
      : mark === "wrong"
        ? "animate-shake"
        : mark === "answer" || mark === "missed"
          ? "animate-glow"
          : ""
    : "";
  const tag = (multi ? LABEL_MULTI : LABEL)[mark];
  const icon =
    mark === "correct" || mark === "answer" || mark === "missed" ? (
      <CheckIcon className="size-5" draw={fun} />
    ) : mark === "wrong" ? (
      <XIcon className="size-5" />
    ) : null;
  const bubble =
    mark === "correct"
      ? "bg-ok text-white"
      : mark === "wrong"
        ? "bg-bad text-white"
        : mark === "answer" || mark === "missed"
          ? "bg-ok-soft text-ok-ink"
          : mark === "selected"
            ? "bg-primary text-on-primary"
            : "bg-bg text-ink-2";

  return (
    <div>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-pressed={
          mark === "selected" || mark === "correct" || mark === "wrong"
        }
        data-mark={mark}
        className={cx(
          "group flex w-full items-start gap-3 rounded-card p-card text-left transition-[background-color,box-shadow] duration-150 disabled:cursor-default",
          "min-h-tap border-[3px] border-transparent",
          STYLE[mark],
          anim,
        )}
      >
        <span
          className={cx(
            "grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold",
            bubble,
          )}
          aria-hidden
        >
          {icon ?? choice.label}
        </span>
        <span className="min-w-0 flex-1">
          <span className="sr-only">{choice.label}. </span>
          {choice.text && (
            <span className="block leading-relaxed">{choice.text}</span>
          )}
          {choice.code && (
            <pre className="mt-0.5 rounded-lg bg-bg p-2.5 font-mono text-[11.5px] leading-snug whitespace-pre-wrap [overflow-wrap:anywhere] text-ink">
              <code>{choice.code}</code>
            </pre>
          )}
          {tag && (
            <span
              className={cx(
                "mt-1.5 inline-flex items-center gap-1 text-xs font-bold",
                mark === "wrong" ? "text-bad-ink" : "text-ok-ink",
              )}
            >
              {mark === "wrong" ? "✕" : "✓"} {choice.label} {tag}
            </span>
          )}
          {reason && (
            <span
              className={cx(
                "mt-2 block border-t pt-2 text-[0.95rem] leading-relaxed",
                mark === "wrong" ? "border-bad/25 text-bad-ink" : "border-line text-ink-2",
              )}
            >
              → {reason}
            </span>
          )}
        </span>
      </button>
      {choice.image && (
        <ZoomImage
          src={choice.image}
          alt={`보기 ${choice.label} 원본 그림`}
          className="mt-1.5 pl-11"
        />
      )}
    </div>
  );
}
