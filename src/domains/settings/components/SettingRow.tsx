import type { ReactNode } from 'react'

/** 설정 한 줄: 이름·설명 + 오른쪽 조작 */
export const SettingRow = ({ label, desc, children }: { label: string; desc?: string; children: ReactNode }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-3 first:border-t-0">
    {/* 글자 칸에 최소 너비: 자리가 모자라면 오른쪽 조작 버튼이 다음 줄로 내려간다 (글자가 세로로 찌그러지지 않게) */}
    <div className="min-w-0 flex-1 basis-[12rem]">
      <p className="font-semibold">{label}</p>
      {desc && <p className="text-sm text-muted">{desc}</p>}
    </div>
    {children}
  </div>
)
