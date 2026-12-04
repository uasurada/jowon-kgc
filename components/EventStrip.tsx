import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { StoreEvent } from '@/lib/event';

/** 홈 헤더 아래 행사 띠 (행사 기간에만). 누르면 행사 안내 페이지로 */
export default function EventStrip({ event }: { event: StoreEvent }) {
  return (
    <Link href="/event" className="event-strip" data-track="event-strip">
      <span className="event-strip-tag">행사</span>
      <span className="event-strip-text">{event.short}<em> · ~{Number(event.end.slice(5, 7))}/{Number(event.end.slice(8))}까지</em></span>
      <ChevronRight size={16} />
    </Link>
  );
}
