import { Outlet } from 'react-router'
import { useDrStatus } from '@/features/dr/useDrStatus'

// 상단 메뉴. 메뉴와 본문이 같은 상태를 쓰므로 여기서 조회해 본문에 넘긴다
export function DashboardLayout() {
  const dr = useDrStatus()
  const { status } = dr

  return (
    <>
      <header>
        <img src="/vitapet.webp" alt="VitaPet" width="187" height="68" />
        <nav>
          <button type="button" className="on" aria-current="page">운영 대시보드</button>
          <button type="button" disabled={!status?.noticeUrl}
            onClick={() => window.open(status.noticeUrl, '_blank', 'noopener')}>
            사용자 화면
          </button>
        </nav>
        {status ? <span className={status.mode === 'LIVE' ? 'tag live' : 'tag'}>{status.mode}</span> : <span />}
      </header>
      <main>
        <Outlet context={dr} />
      </main>
    </>
  )
}
