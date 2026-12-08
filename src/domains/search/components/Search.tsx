import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useBank } from '../../../data/bank'
import { searchQuestions } from '../logic/search'
import { useProgress } from '../../../store/progress'
import { Page, PageHeader } from '../../../shared/components/ui/Page'
import { SearchResultCard } from './SearchResultCard'

const MAX_RESULTS_SHOWN = 100

/** 문제 검색: 번호 또는 서비스 이름 */
export const Search = () => {
  const questions = useBank((s) => s.bank?.questions)
  const stats = useProgress((s) => s.stats)
  const [params] = useSearchParams()
  const [query, setQuery] = useState(() => params.get('q') ?? '')
  const results = useMemo(() => searchQuestions(questions ?? [], query), [questions, query])
  return (
    <>
      <PageHeader title="문제 검색" />
      <Page>
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="번호(예: 123) 또는 서비스 이름(예: SQS, Aurora)"
          className="min-h-tap w-full rounded-2xl bg-surface px-5 text-lg outline-none placeholder:text-muted focus:ring-2 focus:ring-primary"
          aria-label="검색어"
        />
        {query && <p className="mt-2 text-sm text-muted">{results.length}개 찾음</p>}
        <ul className="auto-cards mt-3">
          {results.slice(0, MAX_RESULTS_SHOWN).map((q) => (
            <li key={q.id}>
              <SearchResultCard q={q} stat={stats[q.id]} />
            </li>
          ))}
        </ul>
      </Page>
    </>
  )
}
