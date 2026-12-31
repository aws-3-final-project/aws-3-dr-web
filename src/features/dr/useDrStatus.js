import { useCallback, useEffect, useRef, useState } from 'react'
import { drApi } from '@/api/dr'

const RUNNING_MS = import.meta.env.MODE === 'mock' ? 300 : 2000
const IDLE_MS = 5000

// 상태를 주기적으로 조회한다. 조회에 실패하면 마지막 상태를 남겨 두고 error 를 채운다
export function useDrStatus() {
  const [status, setStatus] = useState(null)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [clockOffset, setClockOffset] = useState(0)
  const latest = useRef(0) // 늦게 도착한 이전 응답이 새 상태를 덮어쓰지 않게 한다

  const call = useCallback(async (request) => {
    const id = ++latest.current
    const next = await request()
    if (id !== latest.current) return
    setStatus(next)
    setClockOffset(Date.parse(next.serverTime) - Date.now())
    setError('')
  }, [])

  const running = Boolean(status?.running)
  useEffect(() => {
    if (pending) return undefined
    let timer
    let stopped = false
    const poll = async () => {
      try {
        await call(drApi.getStatus)
      } catch (cause) {
        if (!stopped) setError(cause.message)
      }
      if (!stopped) timer = setTimeout(poll, running ? RUNNING_MS : IDLE_MS)
    }
    poll()
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [call, running, pending])

  // 실행 요청. 실패 문구를 돌려주고, 성공하면 빈 문자열을 돌려준다
  const act = useCallback(async (request) => {
    setPending(true)
    try {
      await call(request)
      return ''
    } catch (cause) {
      return cause.message
    } finally {
      setPending(false)
    }
  }, [call])

  return { status, error, pending, clockOffset, act }
}
