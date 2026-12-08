import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'

export const Badge = ({ children, tone = 'soft', className }: { children: ReactNode; tone?: 'soft' | 'ok' | 'bad' | 'warn' | 'primary'; className?: string }) => {
  const t = {
    soft: 'bg-surface-2 text-ink-2',
    ok: 'bg-ok-soft text-ok-ink',
    bad: 'bg-bad-soft text-bad-ink',
    warn: 'bg-warn-soft text-warn-ink',
    primary: 'bg-primary-soft text-primary',
  }[tone]
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', t, className)}>{children}</span>
};

/** 새로 추가된 기출 문제 표시 (기출2에서 온 문제). source가 있으면 원래 위치를 툴팁·스크린리더로 알려 준다. */
export const NewBadge = ({ source, className }: { source?: string; className?: string }) => {
  return (
    <span
      className={cx('inline-flex items-center rounded-full bg-primary px-2 py-0.5 text-[0.7rem] leading-none font-extrabold tracking-wide text-on-primary', className)}
      title={source ? `새 기출 · ${source}` : '새 기출'}
      aria-label={source ? `새 문제, ${source}` : '새 문제'}
    >
      NEW
    </span>
  )
};
