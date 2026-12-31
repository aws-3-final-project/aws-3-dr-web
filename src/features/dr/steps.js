export const STEPS = [
  {
    title: '장애 안내 페이지 활성화',
    description: '기존 도메인의 연결 대상을 안내 페이지로 변경합니다.',
  },
  {
    title: 'Failover 실행',
    description: 'AKS 확장, DB 복원, 전체 서비스 배포 및 검증을 실행합니다.',
    simulation: 'AKS 확장, DB 복원, 전체 서비스 배포 및 검증을 시뮬레이션합니다.',
  },
  {
    title: 'Azure 서비스 전환',
    description: '사용자 요청을 Azure로 전환하고 복구 시간을 기록합니다.',
  },
  {
    title: 'Failback 준비 및 검증',
    description: 'AWS 정상화 확인 후 Azure 변경분을 AWS에 사전 반영합니다. Azure에서 계속 서비스합니다.',
  },
  {
    title: 'AWS 서비스 전환',
    description: 'Azure 쓰기를 중지하고 마지막 변경분과 데이터 정합성을 확인한 뒤 AWS로 전환합니다.',
  },
]

// open: 선언한 장애를 처리하는 중, suspected: 자동 감지했지만 아직 선언하지 않음
export function incidentOf({ incidentStartedAt, detectedAt, completedSteps }) {
  const open = Boolean(incidentStartedAt) && completedSteps < STEPS.length
  return { open, suspected: !open && Boolean(detectedAt) }
}

export const describe = (index, mode) =>
  (mode === 'SIMULATION' && STEPS[index].simulation) || STEPS[index].description
