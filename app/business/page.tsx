'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BookOpen, Building2, Check, Clock, FileText, Gift, MessageCircle, Phone, ReceiptText, Truck } from 'lucide-react';
import PrivacyConsent from '@/components/PrivacyConsent';
import ConsultationHeader from '@/components/ConsultationHeader';
import { ORG_TYPES, isValidEmail } from '@/lib/emailCheck';
import { getAttribution } from '@/lib/attribution';
import { useFormFunnel } from '@/lib/useFormFunnel';
import storePhoto from '../../img/KakaoTalk_20260928_162936624_08.jpg';
import { KAKAO_URL } from '@/lib/contact';
import BizReasons from '@/components/BizReasons';

const PURPOSES = ['직원 선물', '거래처 선물', '행사 답례품', '기타'];
const QUANTITIES = ['10~29세트', '30~49세트', '50~99세트', '100~199세트', '200세트 이상'];
const BUDGETS = ['3~5만원대', '5~10만원대', '10~20만원대', '20만원 이상'];

export default function BusinessOrderConsultation() {
  const [formData, setFormData] = useState({ orgType: '', companyName: '', department: '', contactName: '', jobTitle: '', phone: '', email: '', purpose: '', quantity: '', budgetPerUnit: '', message: '', website: '' });
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const update = (key: string, value: string) => setFormData((prev) => ({ ...prev, [key]: value }));
  // 제품 페이지의 '수량별 견적 받기'로 왔을 때 그 제품명
  const [product, setProduct] = useState('');
  useEffect(() => { setProduct(new URLSearchParams(window.location.search).get('product')?.trim().slice(0, 80) || ''); }, []);

  const emailOk = isValidEmail(formData.email);
  const valid = formData.orgType && formData.companyName.trim() && formData.contactName.trim() && formData.phone.trim() && emailOk && formData.quantity && formData.budgetPerUnit && privacyConsent;
  const missing = [
    !formData.orgType && '기관 구분',
    !formData.companyName.trim() && '회사·기관명',
    !formData.contactName.trim() && '담당자명',
    !formData.phone.trim() && '연락처',
    !emailOk && (formData.email ? '이메일(형식 오류)' : '이메일'),
    !formData.quantity && '주문 수량',
    !formData.budgetPerUnit && '세트당 예산',
    !privacyConsent && '개인정보 동의',
  ].filter((m): m is string => !!m);
  const funnel = useFormFunnel('business', { ...formData, privacyConsent }, missing);

  const handleSubmit = async () => {
    if (!valid) return;
    setIsSubmitting(true);
    funnel('submit');
    try {
      const res = await fetch('/api/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formType: 'business',
          formData: product ? { ...formData, message: `[관심 제품] ${product}${formData.message ? `
${formData.message}` : ''}` } : formData,
          meta: getAttribution(),
        }),
      });
      const result = await res.json();
      funnel(result.success ? 'done' : 'fail');
      if (result.success) setSubmitted(true);
      else alert('오류가 발생했습니다: ' + result.error);
    } catch { funnel('fail'); alert('네트워크 오류가 발생했습니다. 다시 시도해주세요.'); }
    finally { setIsSubmitting(false); }
  };

  if (submitted) {
    return (
      <main className="consult-success business-success">
        <div className="success-card">
          <span className="success-icon"><Check /></span>
          <p className="eyebrow">REQUEST COMPLETE</p>
          <h1>견적 문의가<br />접수되었습니다.</h1>
          <p>수량과 예산을 확인해 알맞은 구성과 견적을 안내해 드리겠습니다.<br /><strong>영업시간(월–토 10:00–20:00)에 접수하셨다면 오늘 안에 연락드립니다.</strong> 그 밖의 시간에는 다음 영업일 오전에 연락드려요.</p>
          <div className="success-actions"><a href="tel:031-268-0304" className="button button-red"><Phone size={18} /> 전화 문의</a><Link href="/" className="button button-dark">홈으로 돌아가기</Link></div>
        </div>
      </main>
    );
  }

  return (
    <main className="consult-page business-page">
      <ConsultationHeader label="기업·단체 주문" active="/business" />
      <section className="consult-hero business-hero">
        <div className="consult-hero-image"><Image src={storePhoto} alt="정관장 조원점 단체 선물 제품 진열" fill priority sizes="100vw" className="object-cover" /></div>
        <div className="consult-hero-shade" />
        <div className="consult-hero-copy">
          <p className="eyebrow light">BUSINESS GIFT</p>
          <h1>수량과 예산에 맞춘<br />기업 선물 제안.</h1>
          <p>직원·거래처 선물부터 행사 답례품까지 견적, 결제, 전국 배송을 한 번에 상담해 드립니다.</p>
          <div className="consult-proof"><span><ReceiptText /> 견적·세금계산서</span><span><Truck /> 일괄·개별 배송</span><span><Clock /> 접수 당일 연락</span></div>
          <a href="#quote" className="button button-red biz-hero-cta">무료 견적 요청하기 <ArrowRight size={16} /></a>
        </div>
      </section>

      <section className="business-benefits">
        <div><FileText /><span><strong>견적서 발행</strong><small>결재용 구성안 제공</small></span></div>
        <div><Gift /><span><strong>수량에 따른 혜택 제공</strong><small>수량·예산에 맞춰 상담</small></span></div>
        <div><Truck /><span><strong>전국 배송</strong><small>여러 주소 개별 발송 상담</small></span></div>
      </section>

      <section className="biz-reasons-wrap" aria-label="담당자가 편한 이유">
        <h2>담당자님은 수량과 예산만 알려 주세요</h2>
        <BizReasons />
      </section>

      <section className="consult-body">
        <div className="consult-form-wrap" id="quote">
          <div className="form-intro"><span>기업 견적 문의</span><h2>필요한 주문 정보를 알려주세요.</h2><p>영업시간(월–토 10:00–20:00)에 접수하시면 <strong>당일 연락</strong>드려요. 저녁·일요일 접수는 다음 영업일 오전에 연락드립니다.</p></div>
          {product && <p className="form-notice"><strong>관심 제품: {product}</strong><br />견적 요청과 함께 전달되며, 수량에 맞춘 구성으로 안내드립니다.</p>}
          <div className="modern-form">
            <input className="hp-field" tabIndex={-1} autoComplete="off" aria-hidden="true" value={formData.website} onChange={(e) => update('website', e.target.value)} />
            <fieldset><legend>기관 구분 <em>필수</em></legend><div className="choice-row">{ORG_TYPES.map((item) => <button key={item} type="button" className={formData.orgType === item ? 'selected' : ''} onClick={() => update('orgType', item)}>{item}</button>)}</div></fieldset>
            <div className="input-grid">
              <label>회사·기관명 <em>필수</em><input value={formData.companyName} onChange={(e) => update('companyName', e.target.value)} placeholder="회사 또는 기관·단체명" autoComplete="organization" /></label>
              <label>부서명 <small>선택</small><input value={formData.department} onChange={(e) => update('department', e.target.value)} placeholder="예: 총무팀, 복지정책과" /></label>
            </div>
            <div className="input-grid">
              <label>담당자명 <em>필수</em><input value={formData.contactName} onChange={(e) => update('contactName', e.target.value)} placeholder="담당자 성함" autoComplete="name" /></label>
              <label>직책 <small>선택</small><input value={formData.jobTitle} onChange={(e) => update('jobTitle', e.target.value)} placeholder="예: 대리, 주무관" autoComplete="organization-title" /></label>
            </div>
            <div className="input-grid">
              <label>연락처 <em>필수</em><input type="tel" value={formData.phone} onChange={(e) => update('phone', e.target.value)} placeholder="010-0000-0000" autoComplete="tel" /></label>
              <label>이메일 <em>필수</em><input type="email" value={formData.email} onChange={(e) => update('email', e.target.value)} placeholder="회사·기관 공식 이메일" autoComplete="email" inputMode="email" /></label>
            </div>
            <p className={`form-hint${formData.email && !emailOk ? ' error' : ''}`}>
              {formData.email && !emailOk
                ? '이메일 형식을 확인해 주세요.'
                : '견적서는 회사·기관 공식 이메일(@회사도메인, @○○.go.kr 등)로 보내드립니다.'}
            </p>
            <fieldset><legend>주문 용도 <small>선택</small></legend><div className="choice-row">{PURPOSES.map((item) => <button key={item} type="button" className={formData.purpose === item ? 'selected' : ''} onClick={() => update('purpose', item)}>{item}</button>)}</div></fieldset>
            <fieldset><legend>주문 수량 <em>필수</em></legend><div className="choice-grid">{QUANTITIES.map((item) => <button key={item} type="button" className={formData.quantity === item ? 'selected' : ''} onClick={() => update('quantity', item)}>{item}</button>)}</div></fieldset>
            <fieldset><legend>세트당 예산 <em>필수</em></legend><div className="choice-grid">{BUDGETS.map((item) => <button key={item} type="button" className={formData.budgetPerUnit === item ? 'selected' : ''} onClick={() => update('budgetPerUnit', item)}>{item}</button>)}</div></fieldset>
            <label className="textarea-label">추가 요청사항 <small>선택</small><textarea value={formData.message} onChange={(e) => update('message', e.target.value)} placeholder="희망 납기, 배송지 수, 포장 방식 등 필요한 내용을 적어주세요." rows={4} /></label>
            <p className="form-notice">
              기업·단체 주문은 <strong>선입금 또는 법인카드 결제 확인 후 출고</strong>됩니다.<br />
              입금은 <strong>정관장 조원점(예금주 박시영) 계좌로만</strong> 안내드리며, 정관장 제품 외 타 업체 물품의 대리 구매나 대금 송금 요청에는 응하지 않습니다.<br />
              택배 송장의 보내는 분 주소는 반품·교환 처리를 위해 <strong>정관장 조원점 매장 주소</strong>로 표기되며, 보내는 분 성함과 연락처만 주문하신 회사·담당자 정보로 기재됩니다.
            </p>
            <PrivacyConsent checked={privacyConsent} onChange={setPrivacyConsent} className="privacy-box" />
            <button onClick={handleSubmit} disabled={isSubmitting || !valid} className="form-submit">
              {isSubmitting ? '접수 중...' : <>무료 견적 요청하기 <ArrowRight size={18} /></>}
            </button>
            <p className="form-footnote">견적 문의는 결제나 주문 확정이 아닙니다.</p>
          </div>
        </div>
        <aside className="consult-aside">
          <div className="aside-card direct-card"><p className="eyebrow">DIRECT CONTACT</p><h3>일정이 급하신가요?</h3><p>월–토 10:00–20:00</p><a href="tel:031-268-0304"><Phone /> 031-268-0304</a><a href={KAKAO_URL} target="_blank" rel="noopener noreferrer"><MessageCircle /> 카카오톡 상담</a></div>
          <div className="aside-card catalog-card"><BookOpen /><h3>정관장 선물 카탈로그</h3><p>제품 구성과 가격대를 먼저 살펴보세요.</p><Link href="/catalog">카탈로그 보기 <ArrowRight /></Link></div>
          <div className="aside-card biz-vendor"><p className="eyebrow">VENDOR INFO</p><h3>거래처 등록 정보</h3><dl><dt>상호</dt><dd>정관장 조원점</dd><dt>사업자번호</dt><dd>441-17-02401</dd><dt>대표</dt><dd>박시영</dd><dt>주소</dt><dd>경기 수원시 장안구 경수대로 935 동양파라곤 1층 105호</dd></dl><p>사업자등록증·통장 사본 등 거래처 등록 서류가 필요하시면 바로 보내 드려요.</p></div>
          <div className="aside-list"><p><Check /> 견적서 발행</p><p><Check /> 세금계산서 상담</p><p><Check /> 법인카드 결제</p><p><Check /> 일괄·개별 배송 상담</p></div>
        </aside>
      </section>
    </main>
  );
}
