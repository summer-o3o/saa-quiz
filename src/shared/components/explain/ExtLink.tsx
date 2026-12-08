import type { ReactNode } from 'react'
import { shortUrl } from '../../lib/url'

/** 새 탭으로 여는 바깥 링크 (글자가 없으면 짧은 주소) */
export const ExtLink = ({ url, children }: { url: string; children?: ReactNode }) => (
  <a href={url} target="_blank" rel="noopener noreferrer" className="break-all text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary">
    {children ?? shortUrl(url)}
    <span className="sr-only"> (새 탭에서 열림)</span>
    <span aria-hidden> ↗</span>
  </a>
)
