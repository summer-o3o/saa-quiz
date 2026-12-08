import { NavLink, useLocation } from 'react-router'
import { cx } from '../../../shared/lib/cx'
import { activeNoteIds } from '../../../shared/logic/progress'
import { hidesTabBar, tabsOf } from '../logic/tabs'
import { useProgress } from '../../../store/progress'

/** 아래 탭 (공부 화면에서는 숨김) */
export const TabBar = () => {
  const { pathname } = useLocation()
  const noteCount = useProgress((s) => activeNoteIds(s.note).length)
  if (hidesTabBar(pathname)) return null
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 backdrop-blur pb-safe" aria-label="주 메뉴">
      <ul className="mx-auto grid w-full max-w-[min(100%,40rem)] grid-cols-4 px-2 pt-1">
        {tabsOf(noteCount).map((t) => (
          <li key={t.to}>
            <NavLink to={t.to} end={t.to === '/'} className={({ isActive }) => cx('flex min-h-12 items-center justify-center rounded-xl text-sm font-bold', isActive ? 'text-primary' : 'text-muted')}>
              {t.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
