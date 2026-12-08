import { useEffect, useState, type RefObject } from 'react'
import { headerHeightFor } from '../lib/dom'

/**
 * 문제 글이 머리 뒤로 사라졌는지 (IntersectionObserver). resetKey가 바뀌면(다음 문제) 다시 잰다.
 */
export const useStemGone = ({ stemRef, resetKey }: { stemRef: RefObject<HTMLElement | null>; resetKey: unknown }) => {
  const [gone, setGone] = useState(false)
  useEffect(() => {
    const el = stemRef.current
    if (!el) return
    const head = Math.round(headerHeightFor(el))
    const io = new IntersectionObserver(([e]) => setGone(!e.isIntersecting && e.boundingClientRect.top < 0), { rootMargin: `-${head}px 0px 0px 0px` })
    io.observe(el)
    return () => {
      io.disconnect()
      setGone(false)
    }
  }, [resetKey, stemRef])
  return gone
}
