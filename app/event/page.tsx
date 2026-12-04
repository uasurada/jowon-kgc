// app/event/page.tsx — 매장 행사 안내. 행사 기간에만 내용이 보이고, 끝나면 '진행 중인 행사 없음'으로 바뀐다
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CalendarDays, Check, MessageCircle, Navigation, Phone } from 'lucide-react';
import ConsultationHeader from '@/components/ConsultationHeader';
import { activeEvent } from '@/lib/event';
import { KAKAO_URL, STORE_TEL, TEL_HREF } from '@/lib/contact';

export const revalidate = 600;

const NAVER_PLACE_URL = 'https://map.naver.com/p/entry/place/20945563';

/** '2026-12-04' → '12/4' */
const md = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8))}`;

export async function generateMetadata(): Promise<Metadata> {
  const ev = activeEvent();
  if (!ev) return { title: '매장 행사 안내', robots: { index: false, follow: true }, alternates: { canonical: '/event' } };
  return {
    title: `정관장 ${ev.title} 행사 (${md(ev.start)}~${md(ev.end)})`,
    description: `${ev.headline}. ${ev.items.map((i) => i.title).slice(0, 3).join(' · ')}. 수원 장안구 정관장 조원점 매장 행사 안내.`,
    alternates: { canonical: '/event' },
  };
}

export default function EventPage() {
  const ev = activeEvent();
  return (
    <main className="consult-page">
      <ConsultationHeader label="매장 행사" />
      {!ev ? (
        <section className="pd-hero">
          <div>
            <p className="eyebrow">STORE EVENT</p>
            <h1>지금은 진행 중인<br />매장 행사가 없어요</h1>
            <p>새 행사가 시작되면 이곳과 카카오톡 채널로 알려 드릴게요.</p>
            <div className="pd-hero-actions">
              <Link href="/products" className="button button-red">제품 둘러보기 <ArrowRight size={16} /></Link>
              <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer" className="button button-kakao"><MessageCircle size={16} />카카오톡 채널</a>
            </div>
          </div>
        </section>
      ) : (
        <>
          <section className="pd-hero">
            <div>
              <p className="eyebrow">STORE EVENT</p>
              <h1>{ev.title}</h1>
              <p>{ev.headline}<br /><CalendarDays size={15} className="ev-cal" /> {ev.period}</p>
            </div>
          </section>

          <div className="pd-wrap ev-wrap">
            <div className="ev-layout">
              <figure className="ev-poster">
                <Image src={ev.poster.src} alt={ev.poster.alt} width={ev.poster.width} height={ev.poster.height} priority sizes="(min-width: 900px) 420px, 100vw" />
              </figure>
              <div>
                <ol className="ev-items">
                  {ev.items.map((item, i) => (
                    <li key={item.title}>
                      <b>{String(i + 1).padStart(2, '0')}</b>
                      <div>
                        <strong>{item.title}</strong>
                        {item.detail && <span>{item.detail}</span>}
                        {item.note && <small>{item.note}</small>}
                      </div>
                    </li>
                  ))}
                </ol>
                <ul className="ev-notes">
                  {ev.notes.map((n) => <li key={n}><Check size={14} />{n}</li>)}
                </ul>
              </div>
            </div>

            <div className="pd-cta" data-track="event">
              <p><strong>행사 제품이 궁금하세요?</strong> 재고와 적용 여부를 전화·카톡으로 먼저 확인해 드려요.<br />경기 수원시 장안구 경수대로 935 동양파라곤 1층 105호 · 월–토 10:00–20:00</p>
              <div className="sl-cta-actions">
                <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer" className="button button-kakao"><MessageCircle size={16} />카톡으로 물어보기</a>
                <a href={TEL_HREF} className="button button-dark"><Phone size={16} />{STORE_TEL}</a>
                <a href={NAVER_PLACE_URL} target="_blank" rel="noopener noreferrer" className="button button-dark"><Navigation size={16} />길찾기</a>
              </div>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
