import type { Tone } from "../../logic/keywords";

/**
 * 해설 앞에 붙이는 키워드 칩. 해설은 풀어 쓴 말이라 보기의 형광펜 문구가 그대로 안 나올 때가 많아서,
 * 그 보기의 핵심이 무엇인지 칩으로 먼저 보여 준다. 해설 안에 같은 문구가 있어 이미 칠해지면 그 칩은 뺀다.
 * tone="bad"(빨강)는 오답 보기 키워드만, tone="hl"(노랑)은 정답 보기 키워드만 넘길 것.
 * 해설 화면(답을 고른 뒤)에서만 쓴다.
 */
export const KeyChips = ({ keys, text, tone }: { keys?: readonly string[]; text: string; tone: Tone }) => {
  const shown = (keys ?? []).filter((k) => k && !text.includes(k));
  if (!shown.length) return null;
  return (
    <>
      <span className="sr-only">{tone === "bad" ? "틀린 부분: " : "정답 키워드: "}</span>
      {shown.map((k) => (
        <span key={k} className={tone === "bad" ? "bad-chip" : "key-chip"} data-bad-chip={tone === "bad" ? true : undefined} data-key-chip={tone === "hl" ? true : undefined}>
          {k}
        </span>
      ))}{" "}
    </>
  );
};

/** 오답 해설 앞 빨간 키워드 칩 */
export const BadChips = ({ keys, text }: { keys?: readonly string[]; text: string }) => <KeyChips keys={keys} text={text} tone="bad" />;

/** 정답 해설 위: 정답 보기마다 "✓ B [키워드]" 한 줄 (해설 줄에 같은 문구가 있으면 그 칩은 뺌) */
export const AnswerChips = ({ answers, text }: { answers: readonly { label: string; keys: readonly string[] }[]; text: string }) => {
  const rows = answers.filter((a) => a.keys.some((k) => k && !text.includes(k)));
  if (!rows.length) return null;
  return (
    <span className="mt-1 block" data-answer-chips>
      {rows.map((a) => (
        <span key={a.label} className="mr-2 inline">
          <span className="mr-1 text-sm font-bold text-ok-ink">✓ {a.label}</span>
          <KeyChips keys={a.keys} text={text} tone="hl" />
        </span>
      ))}
    </span>
  );
};
