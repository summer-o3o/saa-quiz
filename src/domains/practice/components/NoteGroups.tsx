import type { NoteGroup, NoteSort } from '../logic/noteList'
import { NoteList } from './NoteList'

/** 유형별·서비스별 묶음. onStart가 있으면 묶음마다 "이것만 다시 풀기" */
export const NoteGroups = ({ groups, sort, onStart, onStartGroup }: { groups: readonly NoteGroup[]; sort: NoteSort; onStart?: (qid: string) => void; onStartGroup?: (ids: string[]) => void }) => (
  <div className="mt-4 space-y-6">
    {groups.map((g) => (
      <section key={g.name}>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-bold">
            {g.name} <span className="text-muted">{g.rows.length}</span>
          </h2>
          {onStartGroup && (
            <button type="button" className="min-h-10 text-sm font-semibold text-primary" onClick={() => onStartGroup(g.rows.map((r) => r.q.id))}>
              {sort === 'topic' ? '이 유형만 다시 풀기' : '이것만 다시 풀기'}
            </button>
          )}
        </div>
        <NoteList rows={g.rows} onStart={onStart} />
      </section>
    ))}
  </div>
)
