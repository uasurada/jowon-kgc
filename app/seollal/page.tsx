// app/seollal/page.tsx — 2027 설 선물 가이드 (예산별·받는 분별 추천, 청탁금지법 기준, 주문 일정)
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Building2, CalendarDays, ChevronDown, MessageCircle, PackageCheck, Phone, Scale, Truck } from 'lucide-react';
import ConsultationHeader from '@/components/ConsultationHeader';
import BizReasons from '@/components/BizReasons';
import ProductCard from '@/components/ProductCard';
import { getSettings, getVisibleProducts } from '@/lib/products';
import { recommend } from '@/lib/productInfo';
import { KAKAO_URL, STORE_TEL, TEL_HREF } from '@/lib/contact';

export const revalidate = 600;

export const metadata: Metadata = {
  title: '2027 설 선물 추천 · 예산별 정관장 선물 · 청탁금지법 기준',
  description: '2027 설 선물로 좋은 정관장 홍삼을 예산별·받는 분별로 골라 보세요. 청탁금지법 명절 기간(1.14~2.12) 30만원 기준, 택배·대량 주문 안내. 수원 정관장 조원점.',
  alternates: { canonical: '/seollal' },
};

// 2027 설날 2월 7일(일), 연휴 2월 6일~9일(대체공휴일 9일) — 우주항공청 월력요항 기준
// 청탁금지법 시행령 제17조: 설날 전 24일 ~ 후 5일은 농수산물·가공품 선물 30만원
const BUDGET_GROUPS = [
  { b: 'u5', t: 'business', title: '5만원 미만', sub: '가볍게 감사 인사 · 여러 분께 돌리는 선물' },
  { b: '5', t: 'business', title: '5만원대', sub: '직원·거래처 선물로 가장 많이 찾는 가격대' },
  { b: '10', t: 'parents', title: '10만원대', sub: '부모님 설 선물로 가장 많이 고르시는 가격대' },
  { b: '20', t: 'parents', title: '20만원대', sub: '귀한 분·어른께 드리는 선물 (설 기간 청탁금지법 30만원 이내)' },
];

const WHO_LINKS = [
  { t: 'parents', label: '부모님·어르신' },
  { t: 'vip', label: '귀한 분·윗사람' },
  { t: 'business', label: '거래처·직원 단체' },
  { t: 'women', label: '아내·여성' },
  { t: 'men', label: '남편·남성' },
  { t: 'student', label: '수험생·청소년' },
];

const faqItems = [
  { q: '2027년 설날은 언제인가요?', a: '2027년 설날은 2월 7일 일요일입니다. 설 연휴는 2월 6일(토)부터 대체공휴일인 2월 9일(화)까지 나흘입니다.' },
  { q: '설 선물은 언제까지 주문해야 하나요?', a: '설 연휴 전에는 택배 물량이 몰리고 택배사 접수 마감이 있습니다. 택배로 보내실 선물은 1월 중순까지 상담해 주시면 여유 있게 준비할 수 있습니다. 정확한 마감일은 매장(031-268-0304)에서 안내해 드립니다.' },
  { q: '청탁금지법상 홍삼 선물은 얼마까지 가능한가요?', a: '공직자·교직원·언론인 등에게 주는 선물에 적용되는 기준입니다. 홍삼처럼 농수산물을 원료의 절반 넘게 쓴 농수산가공품은 평소 15만원, 2027년 설 기간(1월 14일~2월 12일)에는 30만원까지 가능합니다. 택배는 발송일 기준입니다. 제품마다 원료 구성이 달라 해당 여부는 매장에서 확인해 드리며, 직무와 직접 관련된 분께는 금액과 관계없이 제한될 수 있습니다.' },
  { q: '받는 분 주소를 몰라도 설 선물을 보낼 수 있나요?', a: '네. 받는 분의 성함과 연락처만 알려 주시면 매장에서 받는 분께 주소 입력 링크를 문자로 보내 드리고, 입력하신 주소로 선물 포장해 택배로 보내 드립니다.' },
  { q: '회사 직원·거래처 설 선물도 단체로 주문할 수 있나요?', a: '가능합니다. 수량과 1인당 예산에 맞춘 구성, 견적서와 세금계산서, 여러 주소로 나누어 보내는 개별 배송까지 상담해 드립니다. 수량이 많을수록 일찍 문의해 주시면 좋습니다.' },
  { q: '매장에서 직접 받아 갈 수도 있나요?', a: '네. 수원시 장안구 경수대로 935 동양파라곤 1층 105호 정관장 조원점에서 영업시간(월–토 10:00–20:00)에 받아 가실 수 있습니다. 미리 연락 주시면 포장해 두겠습니다.' },
];

const faqSchema = {
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faqItems.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
};

export default async function SeollalPage() {
  const [products, settings] = await Promise.all([getVisibleProducts(), getSettings()]);
  const groups = BUDGET_GROUPS.map((g) => ({ ...g, items: recommend(products, { target: g.t, budget: g.b, form: 'any' }, 4) }))
    .filter((g) => g.items.length);

  return (
    <main className="consult-page">
      <ConsultationHeader label="설 선물 가이드" />

      <section className="pd-hero sl-hero">
        <div>
          <p className="eyebrow">2027 SEOLLAL GIFT GUIDE</p>
          <h1>2027 설 선물,<br />예산과 받는 분에 맞춰 골라 드려요</h1>
          <p>설날은 <strong>2월 7일(일)</strong>, 연휴는 2월 6일~9일입니다.<br />매장에서 상담 후 전국 어디든 선물 포장해서 택배로 보내 드립니다.</p>
          <div className="pd-hero-actions">
            <a href={KAKAO_URL} target="_blank" rel="noopener noreferrer" className="button button-kakao" data-track="seollal"><MessageCircle size={16} />카톡으로 물어보기</a>
            <Link href="/personal" className="button button-red">설 선물 상담 신청 <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>

      <div className="pd-wrap">
        <section className="sl-dates" aria-label="설 선물 일정">
          <div><CalendarDays /><small>설날</small><strong>2027년 2월 7일(일)</strong><span>연휴 2월 6일(토) ~ 9일(화)</span></div>
          <div><Truck /><small>택배 선물 상담</small><strong>1월 중순까지 권장</strong><span>연휴 전 택배 마감이 있어요. 정확한 날짜는 매장 안내</span></div>
          <div><Scale /><small>청탁금지법 명절 기간</small><strong>1월 14일 ~ 2월 12일</strong><span>농수산가공품 선물 30만원까지 (발송일 기준)</span></div>
        </section>

        <section className="sl-section">
          <div className="sl-head">
            <p className="eyebrow">BY BUDGET</p>
            <h2>예산별 설 선물 추천</h2>
            <p>정관장 공식 정가 기준입니다. 명절 행사 혜택은 상담 때 안내해 드려요.</p>
          </div>
          {groups.map((g) => (
            <div key={g.b} className="sl-budget">
              <div className="sl-budget-head">
                <h3>{g.title}<span>{g.sub}</span></h3>
                <Link href={`/recommend?t=${g.t}&b=${g.b}&f=any`} className="text-link">더 보기 <ArrowRight size={15} /></Link>
              </div>
              <div className="pd-grid">
                {g.items.map(({ product, option }) => (
                  <ProductCard key={product.id} product={product} priceMode={settings.priceMode} option={option} />
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="sl-section sl-biz">
          <div className="sl-head">
            <p className="eyebrow">FOR COMPANIES</p>
            <h2>회사·기관 설 선물 담당자시라면</h2>
            <p>견적부터 결재, 배송, 정산까지 매장이 맡아 드려요. 담당자님은 수량과 예산만 알려 주세요.</p>
          </div>
          <BizReasons />
          <div className="sl-biz-cta">
            <Link href="/business" className="button button-red" data-track="seollal-biz">무료 견적 요청하기 <ArrowRight size={16} /></Link>
            <p>2분이면 접수돼요. 견적 요청은 주문 확정이 아니며,<br />명절이 가까워지면 인기 구성이 일찍 품절될 수 있어요.</p>
          </div>
        </section>

        <section className="sl-section">
          <div className="sl-head">
            <p className="eyebrow">BY RECIPIENT</p>
            <h2>받는 분으로 찾기</h2>
          </div>
          <div className="sl-who">
            {WHO_LINKS.map((w) => (
              <Link key={w.t} href={`/recommend?t=${w.t}&b=any&f=any`}>{w.label}<ArrowRight size={16} /></Link>
            ))}
          </div>
        </section>

        <section className="sl-section sl-law">
          <div className="sl-head">
            <p className="eyebrow">GIFT RULES</p>
            <h2>청탁금지법, 설 선물은 얼마까지?</h2>
            <p>공직자·교직원·언론인 등에게 선물할 때 적용되는 기준입니다.</p>
          </div>
          <table>
            <thead><tr><th>구분</th><th>평소</th><th>2027 설 기간<br /><small>1월 14일 ~ 2월 12일</small></th></tr></thead>
            <tbody>
              <tr><td>농수산물·농수산가공품<br /><small>홍삼처럼 농수산물을 원료의 절반 넘게 쓴 제품</small></td><td>15만원</td><td><strong>30만원</strong></td></tr>
              <tr><td>그 밖의 선물</td><td>5만원</td><td>5만원</td></tr>
            </tbody>
          </table>
          <ul>
            <li>택배로 보내면 <strong>발송일</strong>을 기준으로 봅니다.</li>
            <li>제품마다 원료 구성이 달라 농수산가공품에 해당하는지는 매장에서 확인해 드립니다.</li>
            <li>직무와 직접 관련된 분(인허가·평가·계약 담당 등)께는 금액과 관계없이 선물이 제한될 수 있습니다.</li>
          </ul>
          <p className="sl-law-src">국민권익위원회 청탁금지법 안내(1588-3884)를 바탕으로 정리한 참고 자료이며, 법률 자문이 아닙니다.</p>
        </section>

        <section className="sl-section">
          <div className="sl-head">
            <p className="eyebrow">HOW TO ORDER</p>
            <h2>이렇게 주문하세요</h2>
          </div>
          <ol className="sl-steps">
            <li><b>1</b><div><strong>상담 남기기</strong><span>카톡·전화·상담 신청으로 받는 분과 예산을 알려 주세요.</span></div></li>
            <li><b>2</b><div><strong>매장에서 연락</strong><span>알맞은 구성과 금액을 안내해 드리고 결제를 도와드립니다.</span></div></li>
            <li><b>3</b><div><strong>포장·발송</strong><span>선물 포장 후 택배로 보내거나, 매장에서 바로 받아 가세요.</span></div></li>
          </ol>
          <div className="sl-perks">
            <p><PackageCheck /> 받는 분 주소를 몰라도 연락처만으로 보낼 수 있어요</p>
            <p><Building2 /> 단체 주문은 견적서·세금계산서·여러 주소 개별 배송까지</p>
          </div>
        </section>

        <section className="sl-section">
          <div className="sl-head"><p className="eyebrow">FAQ</p><h2>설 선물 자주 묻는 질문</h2></div>
          <div className="faq-list">
            {faqItems.map((item) => (
              <details key={item.q}><summary><span>{item.q}</span><ChevronDown className="faq-chevron" /></summary><p>{item.a}</p></details>
            ))}
          </div>
        </section>

        <div className="pd-cta" data-track="seollal">
          <p><strong>고르기 어려우세요?</strong> 받는 분과 예산만 알려 주시면 매장에서 직접 골라 드려요.</p>
          <div className="sl-cta-actions">
            <Link href="/business" className="button button-dark"><Building2 size={16} />단체 견적 요청</Link>
            <a href={TEL_HREF} className="button button-dark"><Phone size={16} />{STORE_TEL}</a>
          </div>
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
    </main>
  );
}
