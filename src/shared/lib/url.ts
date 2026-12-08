/** 링크 글자: "AWS 문서 · 경로 끝 두 조각" (주소가 이상하면 그대로) */
export const shortUrl = (u: string): string => {
  try {
    const url = new URL(u)
    const path = url.pathname.replace(/\/$/, '').split('/').filter(Boolean)
    const tail = path.slice(-2).join('/')
    return `${url.hostname.replace(/^www\./, '').replace('docs.aws.amazon.com', 'AWS 문서')} · ${decodeURIComponent(tail).slice(0, 60)}`
  } catch {
    return u
  }
}
