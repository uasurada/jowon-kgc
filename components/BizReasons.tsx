import { FileText, Gift, PackageCheck, ReceiptText, Scale, ShieldCheck, Truck } from 'lucide-react';

// 회사·기관 선물 담당자가 걱정하는 일 → 매장이 대신 해 주는 일 (기업 주문 화면에서 실제로 안내하는 내용만)
const REASONS = [
  { icon: FileText, title: '결재용 견적서', text: '구성안과 견적서를 회사·기관 공식 이메일로 보내 드려요. 그대로 결재에 올리시면 됩니다.' },
  { icon: Gift, title: '수량에 따른 혜택 제공', text: '주문 수량에 맞춰 혜택을 드리고, 회사 명의 견적서에 그대로 적어 드려요. 결재와 정산까지 투명합니다.' },
  { icon: Scale, title: '예산·청탁금지법 맞춤', text: '1인당 예산과 받는 분에 맞춰 한도 안에서 구성을 제안해 드려요.' },
  { icon: Truck, title: '한 곳 일괄 · 여러 주소 개별 배송', text: '사무실로 한 번에 받거나, 받는 분마다 따로 보내 드려요. 송장에는 회사·담당자 이름이 들어갑니다.' },
  { icon: ReceiptText, title: '세금계산서 · 법인카드', text: '세금계산서 발행과 법인카드 결제로 정산이 간단해요.' },
  { icon: ShieldCheck, title: 'KGC 공식 가맹점 정품', text: '본사 정품만 다루고, 반품·교환은 매장이 직접 처리해 드려요.' },
  { icon: PackageCheck, title: '포장까지 매장에서', text: '선물 포장과 쇼핑백 구성까지 맞춰 드려요. 담당자님은 명단만 정리해 주세요.' },
];

/** 기업·단체 선물을 이 매장에서 하면 편한 이유 */
export default function BizReasons() {
  return (
    <div className="biz-reasons">
      {REASONS.map(({ icon: Icon, title, text }) => (
        <div key={title}><Icon /><strong>{title}</strong><span>{text}</span></div>
      ))}
    </div>
  );
}
