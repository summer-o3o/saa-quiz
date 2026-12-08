/** 공부 화면(풀이·결과·한 문제씩·문제 보기)에서는 아래 탭을 숨긴다 */
export const hidesTabBar = (pathname: string): boolean => /\/(run|result)|^\/single|^\/new|^\/q\//.test(pathname)

/** 아래 탭 목록 (오답노트는 남은 문제 수) */
export const tabsOf = (noteCount: number): readonly { to: string; label: string }[] => [
  { to: '/', label: '홈' },
  { to: '/review', label: noteCount ? `오답노트 ${noteCount}` : '오답노트' },
  { to: '/stats', label: '기록' },
  { to: '/settings', label: '설정' },
]
