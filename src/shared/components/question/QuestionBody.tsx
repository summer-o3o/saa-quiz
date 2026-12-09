import type { Ref } from 'react'
import type { Question } from '../../../data/schema'
import { questionCategoryOf, questionNumbers } from '../../logic/questionLabel'
import { Marked } from './Marked'
import { NewBadge } from '../ui/Badge'
import { ZoomImage } from './ZoomImage'

/** 문제 위 한 줄: NEW · 몇 번째 · Q번호 · 출처(예전 기출은 유형) · 예전 시험/종료 서비스 */
const QuestionMeta = ({ q, position }: { q: Question; position?: { index: number; total: number } }) => (
  <p className="text-sm font-semibold text-muted">
    {q.flags.new && <NewBadge source={q.source} className="mr-1.5 align-[1px]" />}
    {position && `${position.index + 1} / ${position.total} · `}
    {questionNumbers(q)}
    {` · ${questionCategoryOf(q)}`}
    {q.flags.legacy && ' · 예전 시험(SAA-C02)'}
    {q.flags.retired && ` · 지금은 없는 서비스(${q.flags.retired})`}
  </p>
)

/** 번역한 문제의 영어 원문 (접힘) */
const OriginalText = ({ original }: { original: NonNullable<Question['original']> }) => (
  <details className="mt-3 rounded-xl bg-surface-2 px-4 py-2 text-sm">
    <summary className="min-h-tap cursor-pointer content-center font-bold text-ink-2">영어 원문 보기</summary>
    <div lang="en" className="pb-2 leading-relaxed text-ink-2">
      <p className="whitespace-pre-line">{original.stem}</p>
      <ul className="mt-2 space-y-1">
        {original.choices.map((c) => (
          <li key={c.label}>
            <b>{c.label}.</b> {c.text}
          </li>
        ))}
      </ul>
    </div>
  </details>
)

/** 문제 글·그림·원문·"n개를 고르세요" */
export const QuestionBody = ({ q, position, marks, stemRef }: { q: Question; position?: { index: number; total: number }; marks?: readonly string[]; stemRef?: Ref<HTMLParagraphElement> }) => (
  <div className="prose-q">
    <QuestionMeta q={q} position={position} />
    <p ref={stemRef} className="mt-2 whitespace-pre-line text-lg leading-relaxed font-medium">
      <Marked text={q.stem} marks={marks} />
    </p>
    {q.images.map((img) => (
      <ZoomImage key={img.src} src={img.src} w={img.w} h={img.h} alt="문제 그림" className="mt-3" />
    ))}
    {q.original && <OriginalText original={q.original} />}
    {q.pick > 1 && (
      <p className="mt-3 inline-flex rounded-full bg-primary-soft px-3 py-1 text-sm font-bold text-primary" role="note">
        {q.pick}개를 고르세요
      </p>
    )}
  </div>
)
