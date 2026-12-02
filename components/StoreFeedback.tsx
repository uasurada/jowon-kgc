'use client';

import { useEffect } from 'react';

/** 매장 태블릿: 버튼·제품 카드를 누르면 눌린 모양 + 짧은 '톡' 소리 (진동 모터가 있는 기기는 살짝 진동) */
export default function StoreFeedback() {
  useEffect(() => {
    type AC = typeof AudioContext;
    const Ctx: AC | undefined = window.AudioContext || (window as unknown as { webkitAudioContext?: AC }).webkitAudioContext;
    let ctx: AudioContext | null = null;
    let last = 0;

    const tick = () => {
      if (!Ctx) return;
      try {
        ctx = ctx ?? new Ctx();
        if (ctx.state === 'suspended') ctx.resume();
        const t = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1100, t);
        osc.frequency.exponentialRampToValueAtTime(700, t + 0.05);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.12, t + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.08);
      } catch { /* 소리를 못 내는 기기는 무시 */ }
    };

    const release = (el: Element) => setTimeout(() => el.classList.remove('is-pressed'), 140);

    const onDown = (e: Event) => {
      const el = (e.target as Element | null)?.closest?.('button, a');
      if (!el || (el as HTMLButtonElement).disabled) return;
      el.classList.add('is-pressed');
      const up = () => { release(el); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); window.removeEventListener('touchend', up); window.removeEventListener('touchcancel', up); };
      window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
      window.addEventListener('touchend', up); window.addEventListener('touchcancel', up);
      // 포인터와 터치 이벤트가 같이 오는 기기에서 두 번 울리지 않게
      const now = Date.now();
      if (now - last < 80) return;
      last = now;
      tick();
      try { navigator.vibrate?.(12); } catch { /* 진동 없는 기기 */ }
    };

    const type = 'PointerEvent' in window ? 'pointerdown' : 'touchstart';
    document.addEventListener(type, onDown, { passive: true });
    return () => document.removeEventListener(type, onDown);
  }, []);
  return null;
}
