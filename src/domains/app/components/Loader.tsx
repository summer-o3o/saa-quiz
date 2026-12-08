import { useBank } from '../../../data/bank'

const LoadError = ({ error }: { error?: string }) => (
  <div className="grid min-h-dvh place-items-center p-gutter text-center">
    <div>
      <p className="text-lg font-bold">문제를 불러오지 못했어요</p>
      <p className="mt-1 text-sm text-muted">{error}</p>
      <button type="button" className="mt-4 min-h-11 rounded-2xl bg-primary px-5 font-semibold text-on-primary" onClick={() => window.location.reload()}>
        다시 시도
      </button>
    </div>
  </div>
)

/** 문제 데이터를 불러오는 동안 / 실패 */
export const Loader = () => {
  const status = useBank((s) => s.status)
  const error = useBank((s) => s.error)
  if (status === 'error') return <LoadError error={error} />
  return <div className="grid min-h-dvh place-items-center text-muted">불러오는 중…</div>
}
