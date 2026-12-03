// app/api/track/route.ts — 방문 기록 (로그인 없음, 실패해도 조용히 무시)
import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getRequestMeta } from '@/lib/requestMeta';
import { classifySource, isBotUa } from '@/lib/traffic';
import { isAdminRequest } from '@/lib/adminSession';
import { markAdmin } from '@/lib/adminMarks';

export async function POST(request: NextRequest) {
  try {
    if (!sql) return new NextResponse(null, { status: 204 });
    const meta = await getRequestMeta(request);
    if (isBotUa(meta.ua)) return new NextResponse(null, { status: 204 });

    const body = await request.json().catch(() => ({}));
    const visitor = String(body.visitor ?? '').slice(0, 40) || null;

    // 관리자로 로그인된 브라우저: 이 브라우저와 IP를 관리자로 표시하고 방문으로 세지 않는다
    if (await isAdminRequest(request)) {
      await markAdmin(visitor, meta.ipHash);
      return new NextResponse(null, { status: 204 });
    }

    const path = String(body.path ?? '').slice(0, 200);
    if (!path.startsWith('/') || path.startsWith('/admin')) return new NextResponse(null, { status: 204 });

    // 전화·카톡 버튼 누름
    if (body.click === 'kakao' || body.click === 'tel') {
      const where = typeof body.where === 'string' ? body.where.slice(0, 20) : null;
      await sql`
        INSERT INTO contact_clicks (kind, path, place, device, geo_country, visitor, ip_hash)
        VALUES (${body.click}, ${path}, ${where}, ${meta.device}, ${meta.country}, ${visitor || meta.ipHash}, ${meta.ipHash})
      `;
      return new NextResponse(null, { status: 204 });
    }
    // 상담 신청서 진행 단계
    if (typeof body.formStep === 'string') {
      const form = body.form === 'personal' || body.form === 'business' ? body.form : null;
      const step = ['start', 'ready', 'submit', 'done', 'fail', 'leave'].includes(body.formStep) ? body.formStep : null;
      if (!form || !step) return new NextResponse(null, { status: 204 });
      const text = (v: unknown, max: number) => (typeof v === 'string' && v ? v.slice(0, max) : null);
      await sql`
        INSERT INTO form_events (form, step, field, missing, device, visitor, ip_hash)
        VALUES (${form}, ${step}, ${text(body.field, 40)}, ${text(body.missing, 200)}, ${meta.device}, ${visitor || meta.ipHash}, ${meta.ipHash})
      `;
      return new NextResponse(null, { status: 204 });
    }
    const entry = body.entry === true;

    await sql`
      INSERT INTO page_views (path, entry, source, device, geo_country, geo_region, geo_city, visitor, ip_hash)
      VALUES (
        ${path}, ${entry},
        ${entry ? classifySource({ src: body.src, ref: body.ref, ua: meta.ua }) : null},
        ${meta.device}, ${meta.country}, ${meta.region}, ${meta.city},
        ${visitor || meta.ipHash}, ${meta.ipHash}
      )
    `;

    // 400일 지난 기록은 가끔 정리
    if (Math.random() < 0.01) {
      await sql`DELETE FROM page_views WHERE created_at < now() - interval '400 days'`;
      await sql`DELETE FROM contact_clicks WHERE created_at < now() - interval '400 days'`;
      await sql`DELETE FROM form_events WHERE created_at < now() - interval '400 days'`;
    }
  } catch (e) {
    console.error('track failed:', e);
  }
  return new NextResponse(null, { status: 204 });
}
