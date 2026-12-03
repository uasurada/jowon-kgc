// lib/useFormFunnel.ts — 상담 신청서를 어디까지 쓰다 멈췄는지 기록 (화면에는 아무것도 바꾸지 않는다)
import { useEffect, useRef } from 'react';
import { recordFormStep, setPendingForm } from './attribution';

/**
 * data: 신청서 입력값 (값은 보내지 않고 어느 칸이 바뀌었는지만 본다)
 * missing: 지금 비어 있는 필수 칸 이름
 * 돌려주는 함수로 접수 버튼 결과를 알린다: submitted('submit' | 'done' | 'fail')
 */
export function useFormFunnel(form: 'personal' | 'business', data: Record<string, unknown>, missing: string[]) {
  const prev = useRef(data);
  const started = useRef(false);
  const ready = useRef(false);
  const done = useRef(false);
  const lastField = useRef<string | null>(null);
  const missingRef = useRef(missing);
  missingRef.current = missing;

  useEffect(() => {
    const changed = Object.keys(data).find((k) => k !== 'website' && data[k] !== prev.current[k]);
    prev.current = data;
    if (!changed) return;
    lastField.current = changed;
    if (!started.current) {
      started.current = true;
      recordFormStep(form, 'start', changed);
    }
    if (!ready.current && missing.length === 0) {
      ready.current = true;
      recordFormStep(form, 'ready');
    }
    if (!done.current) setPendingForm(form, { field: changed, missing });
  }, [form, data, missing]);

  // 쓰기 시작했는데 접수하지 않고 페이지를 떠나면 남긴다 (창 닫기·다른 페이지 이동·다른 앱으로 전환).
  // 다른 앱에 다녀와서 마저 쓰는 경우가 있어 통계에서는 사람마다 마지막 기록만 본다
  useEffect(() => {
    let left = false;
    const leave = () => {
      if (left || !started.current || done.current) return;
      left = true;
      recordFormStep(form, 'leave', lastField.current, missingRef.current);
    };
    const onHide = () => {
      if (document.visibilityState === 'hidden') leave();
      else left = false;
    };
    window.addEventListener('pagehide', leave);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('pagehide', leave);
      document.removeEventListener('visibilitychange', onHide);
      leave();
    };
  }, [form]);

  return (step: 'submit' | 'done' | 'fail') => {
    if (step === 'done') {
      done.current = true;
      setPendingForm(form, null);
    }
    recordFormStep(form, step);
  };
}
