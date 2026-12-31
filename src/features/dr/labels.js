export const HEADLINES = [
  'AWS 서울 리전 장애 감지',
  '장애 안내 페이지 운영 중',
  'Azure 복구 검증 완료',
  'Azure 서비스 운영 중',
  'AWS 복귀 준비 완료',
  'AWS 서비스 정상화 완료',
]
export const TARGETS = { AWS: 'AWS 서울', NOTICE: '안내 페이지', AZURE: 'Azure 한국', UNKNOWN: '확인 불가' }
export const CLOUDS = { AWS: 'AWS · ap-northeast-2', AZURE: 'Azure · Korea Central' }
export const HEALTH = {
  UP: { text: '정상', color: 'mint' },
  DOWN: { text: '응답 없음', color: 'red' },
  UNKNOWN: { text: '확인 중', color: 'gray' },
}
