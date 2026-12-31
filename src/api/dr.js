import { post, request } from './client'

// 재해 복구 API (/drapi/dr/**)
const http = {
  getStatus: () => request('/dr/status'),
  declareIncident: () => post('/dr/incident'),
  runStep: (step) => post(`/dr/steps/${step}/run`),
  reset: () => post('/dr/reset'),
}

// 가짜 데이터는 npm run dev:mock 에서만 쓴다. 운영 빌드에는 포함되지 않는다
export const drApi = import.meta.env.MODE === 'mock' ? (await import('./mock')).mock : http
