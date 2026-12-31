// WAS 호출 공통 처리. 규격은 API.md 참고
export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

const MESSAGES = {
  403: '요청을 확인하지 못했습니다. 다시 시도해 주세요.',
  404: '없는 단계입니다.',
  409: '지금은 실행할 수 없습니다.',
}

export async function request(path, options) {
  let response
  try {
    response = await fetch('/drapi' + path, {
      credentials: 'same-origin',
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
      ...options,
      headers: { Accept: 'application/json, application/problem+json', ...options?.headers },
    })
  } catch {
    throw new ApiError(0, '서버에 연결할 수 없습니다.')
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.detail || MESSAGES[response.status] || `요청을 처리하지 못했습니다. (HTTP ${response.status})`,
    )
  }
  if (!data) throw new ApiError(response.status, '서버 응답을 읽을 수 없습니다.')
  return data
}

// 실행 요청은 드물어서 토큰을 저장하지 않고 매번 새로 받는다
export async function post(path) {
  const { headerName, token } = await request('/auth/csrf')
  return request(path, { method: 'POST', headers: { [headerName]: token } })
}
