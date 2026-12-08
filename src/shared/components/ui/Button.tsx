import { cx } from '../../lib/cx'

export type BtnTone = 'primary' | 'ok' | 'bad' | 'soft' | 'ghost'

const TONES: Record<BtnTone, string> = {
  primary: 'bg-primary text-on-primary disabled:bg-surface-2 disabled:text-muted',
  ok: 'bg-ok text-white',
  bad: 'bg-bad text-white',
  soft: 'bg-surface-2 text-ink',
  ghost: 'bg-transparent text-ink-2',
}

export const Button = ({
  children,
  tone = 'primary',
  big,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: BtnTone; big?: boolean }) => {
  return (
    <button
      type="button"
      {...rest}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition-[transform,background-color] active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100',
        big ? 'min-h-tap w-full px-6 text-lg' : 'min-h-11 px-4 text-sm',
        TONES[tone],
        className,
      )}
    >
      {children}
    </button>
  )
};
