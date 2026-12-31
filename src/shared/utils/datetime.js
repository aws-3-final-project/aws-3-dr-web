export const pad = (number) => String(number).padStart(2, '0')

// ISO 8601 → KST 시각
export const formatTime = (value) =>
  new Date(value).toLocaleTimeString('ko-KR', { hour12: false, timeZone: 'Asia/Seoul' })
