import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { activeEvent } from '@/lib/event';

/** 관리자 화면의 행사 문구. 매장 행사 기간에는 누르면 행사 안내 페이지로 간다 */
export default function PromoNote({ text }: { text: string }) {
  if (!activeEvent()) return <p className="pd-promo">{text}</p>;
  return (
    <Link href="/event" className="pd-promo pd-promo-link">
      <span>{text}</span><b>자세히 <ChevronRight size={14} /></b>
    </Link>
  );
}
