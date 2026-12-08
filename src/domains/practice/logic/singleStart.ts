/** 한 문제씩 시작 위치: ?q=로 고른 문제가 있으면 그 문제, 없으면 저장된 위치(범위 안으로) */
export const singleStartIndex = ({ ids, startQ, cursor }: { ids: readonly string[]; startQ: string | null; cursor: number }): number =>
  startQ && ids.includes(startQ) ? ids.indexOf(startQ) : Math.min(cursor, Math.max(0, ids.length - 1))
