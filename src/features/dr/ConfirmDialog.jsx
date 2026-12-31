import { useEffect, useRef } from 'react'
import { STEPS, describe } from './steps'

export function ConfirmDialog({ dialog, mode, onCancel, onConfirm }) {
  const ref = useRef(null)
  useEffect(() => {
    ref.current.showModal()
  }, [])

  let title
  let detail
  if (dialog.reset) {
    title = '시연을 초기화할까요?'
    detail = '현재 기록을 지우고 장애 감지 시점으로 돌아갑니다.'
  } else if (dialog.declare) {
    title = '장애를 선언할까요?'
    detail = '전환 단계를 실행할 수 있게 됩니다. 선언만으로는 인프라가 바뀌지 않습니다.'
    if (mode === 'LIVE') detail += ' 선언은 이 화면에서 취소할 수 없습니다.'
  } else {
    title = STEPS[dialog.step - 1].title
    const effect = mode === 'SIMULATION' ? '실제 인프라에는 영향이 없습니다.' : '실제 인프라에 바로 적용됩니다.'
    detail = `${describe(dialog.step - 1, mode)} ${effect}`
  }

  return (
    <dialog ref={ref} onClose={onCancel} aria-labelledby="dialog-title">
      <h2 id="dialog-title">{title}</h2>
      <p>{detail}</p>
      <div className="row">
        <button type="button" onClick={onCancel}>취소</button>
        <button type="button" className="primary" onClick={onConfirm}>실행 확인</button>
      </div>
    </dialog>
  )
}
