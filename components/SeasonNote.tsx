import Link from 'next/link';
import { ArrowRight, Gift } from 'lucide-react';

/** 명절 선물 안내 띠 (관리자 화면에서 켜고 끔). 누르면 설 선물 가이드로 */
export default function SeasonNote({ text }: { text: string }) {
  return (
    <Link href="/seollal" className="season-note">
      <Gift size={18} />
      <span>{text}</span>
      <b>설 선물 가이드 <ArrowRight size={14} /></b>
    </Link>
  );
}
