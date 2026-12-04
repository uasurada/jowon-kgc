// lib/event.ts — 매장 행사 안내 (/event 페이지·홈 행사 띠). 행사 기간에만 자동으로 보인다
// 새 행사: 포스터를 public/event/에 넣고 아래 CURRENT_EVENT 내용과 날짜만 바꾼다. 문구는 본사·매장 안내문 그대로 옮긴다

export interface StoreEvent {
  title: string;
  headline: string;
  /** 홈 행사 띠에 들어가는 짧은 문구 */
  short: string;
  start: string; // YYYY-MM-DD (한국 날짜, 이날부터)
  end: string;   // YYYY-MM-DD (이날까지)
  period: string;
  poster: { src: string; width: number; height: number; alt: string };
  items: { title: string; detail?: string; note?: string }[];
  notes: string[];
}

export const CURRENT_EVENT: StoreEvent = {
  title: '12월 正축제',
  headline: '12월, 매장에서 만나는 기적 같은 세일',
  short: '12월 正축제 · 최대 8만원 할인 · 2+1 행사',
  start: '2026-12-04',
  end: '2026-12-27',
  period: '2026년 12월 4일(금) ~ 12월 27일(일)',
  poster: { src: '/event/2026-12-festival.jpg', width: 900, height: 1200, alt: '정관장 12월 正축제 행사 포스터 (2026.12.4~12.27)' },
  items: [
    { title: '20만 / 40만원 이상 결제 시 4만 / 8만원 할인', detail: '멤버스 한정 · 전품목' },
    { title: '2+1 행사', detail: '활기력, ET아웃도어, 홍이장군 면역젤리, 아이칼슘' },
    { title: '100만원 이상 구매 시 5만 포인트 추가 적립', note: '포인트 유효기간: 적립일로부터 3개월' },
    { title: '멤버십 신규 가입 & 5만원 이상 구매 시 신제품 체험키트 증정', note: '소진 시 일부 품목 대체 가능' },
    { title: '에브리타임류 전품목 10% 할인', note: '행사기간 11. 26 ~ 12. 31' },
    { title: '이너제틱 15% 할인' },
  ],
  notes: [
    '멤버스 1인 1회, 비연속식으로 운영됩니다. (단, 활기력 2+1 행사는 연속식)',
    '포인트 사용 금액을 제외한 실 결제금액 기준입니다.',
    '일부 행사는 기간이 다릅니다. 자세한 내용은 매장에 문의해 주세요.',
  ],
};

function todayKst() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
}

/** 오늘(한국 날짜)이 행사 기간이면 행사, 아니면 null */
export function activeEvent(): StoreEvent | null {
  const today = todayKst();
  return today >= CURRENT_EVENT.start && today <= CURRENT_EVENT.end ? CURRENT_EVENT : null;
}
