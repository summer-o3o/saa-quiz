import { useEffect, useState } from 'react'

/** 잠깐 떠 있다 사라지는 알림 글 */
export const useToast = (durationMs: number) => {
  const [message, setMessage] = useState<string | null>(null)
  useEffect(() => {
    if (!message) return
    const t = setTimeout(() => setMessage(null), durationMs)
    return () => clearTimeout(t)
  }, [message, durationMs])
  return { message, show: setMessage, hide: () => setMessage(null) }
}
