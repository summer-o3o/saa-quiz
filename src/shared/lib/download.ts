/** 글을 파일로 내려받게 한다 (브라우저 다운로드) */
export const downloadText = ({ text, fileName, type }: { text: string; fileName: string; type: string }): void => {
  const blob = new Blob([text], { type })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
