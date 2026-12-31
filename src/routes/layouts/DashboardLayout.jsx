import { Outlet } from 'react-router'
import { useDrStatus } from '@/features/dr/useDrStatus'

// 상단 줄과 본문이 같은 상태를 쓰므로 여기서 조회해 본문에 넘긴다
export function DashboardLayout() {
  const dr = useDrStatus()
  const { status } = dr

  return (
    <>
      <header>
        <img src={`${import.meta.env.BASE_URL}vitapet.webp`} alt="VitaPet" width="187" height="68" />
        {status && <span className={status.mode === 'LIVE' ? 'tag live' : 'tag'}>{status.mode}</span>}
      </header>
      <main>
        <Outlet context={dr} />
      </main>
    </>
  )
}
