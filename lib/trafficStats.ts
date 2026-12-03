// lib/trafficStats.ts — 관리자 화면 접속 통계 집계 (한국 시간 기준)
import { sql } from './db';
import { cityName, regionName } from './traffic';
import { IS_ADMIN_VIEW, isAdminRow } from './adminMarks';

type Row = Record<string, unknown>;
const n = (v: unknown) => Number(v ?? 0);

export async function getTrafficStats(days: number) {
  if (!sql) throw new Error('DATABASE_URL is not configured');
  const db = sql;
  // 오늘 0시(KST)부터 days-1일 전 0시까지
  const SINCE = `(date_trunc('day', now() AT TIME ZONE 'Asia/Seoul') - make_interval(days => $1::int - 1)) AT TIME ZONE 'Asia/Seoul'`;
  // 관리자 본인 방문은 빼고 센다
  const pv = (cols: string, tail = '') =>
    db.query(`SELECT ${cols} FROM page_views WHERE created_at >= ${SINCE} AND NOT ${IS_ADMIN_VIEW} ${tail}`, [days]);
  const iq = (cols: string, tail = '') => db.query(`SELECT ${cols} FROM inquiries WHERE created_at >= ${SINCE} ${tail}`, [days]);
  const bucket = days === 1 ? `to_char(created_at AT TIME ZONE 'Asia/Seoul', 'HH24')` : `to_char(created_at AT TIME ZONE 'Asia/Seoul', 'MM-DD')`;

  const [totals, series, sources, regions, cities, devices, pages, orders, orderSources, admin] = await Promise.all([
    pv(`count(DISTINCT visitor)::int AS visitors, count(*)::int AS views, count(*) FILTER (WHERE entry)::int AS visits`),
    pv(`${bucket} AS k, count(DISTINCT visitor)::int AS visitors, count(*)::int AS views`, 'GROUP BY 1'),
    pv(`coalesce(source, '알 수 없음') AS k, count(*)::int AS n`, 'AND entry GROUP BY 1 ORDER BY 2 DESC LIMIT 8'),
    pv(`geo_country, geo_region, count(DISTINCT visitor)::int AS n`, 'GROUP BY 1, 2 ORDER BY 3 DESC LIMIT 20'),
    pv(`geo_city AS k, count(DISTINCT visitor)::int AS n`, `AND geo_country = 'KR' AND geo_city IS NOT NULL GROUP BY 1 ORDER BY 2 DESC LIMIT 8`),
    pv(`coalesce(device, '알 수 없음') AS k, count(DISTINCT visitor)::int AS n`, 'GROUP BY 1 ORDER BY 2 DESC'),
    pv(`path AS k, count(*)::int AS n`, 'GROUP BY 1 ORDER BY 2 DESC LIMIT 8'),
    iq(`count(*) FILTER (WHERE risk_level IS DISTINCT FROM 'bot')::int AS real,
        count(*) FILTER (WHERE risk_level = 'warn')::int AS warn,
        count(*) FILTER (WHERE risk_level = 'bot')::int AS bot`),
    iq(`coalesce(source, '기록 없음') AS k, count(*)::int AS n`, `AND risk_level IS DISTINCT FROM 'bot' GROUP BY 1 ORDER BY 2 DESC LIMIT 8`),
    db.query(`SELECT count(*)::int AS views FROM page_views WHERE created_at >= ${SINCE} AND ${IS_ADMIN_VIEW}`, [days]),
  ]);

  // 전화·카톡 버튼 누름 (표가 아직 없으면 0으로)
  const clicks = (await db.query(
    `SELECT kind, path, count(*)::int AS n FROM contact_clicks
     WHERE created_at >= ${SINCE} AND NOT ${isAdminRow('contact_clicks')} GROUP BY 1, 2 ORDER BY 3 DESC`,
    [days],
  ).catch(() => [])) as Row[];

  // 상담 신청서를 어디까지 썼나 (사람 기준). 표가 아직 없으면 빈 값으로
  const FE = `SELECT * FROM form_events WHERE created_at >= ${SINCE} AND NOT ${isAdminRow('form_events')}`;
  const [opened, steps, quitMissing] = await Promise.all([
    pv(`path AS k, count(DISTINCT visitor)::int AS n`, `AND path IN ('/personal', '/business') GROUP BY 1`),
    db.query(
      `WITH f AS (${FE}) SELECT form, step, count(DISTINCT visitor)::int AS n FROM f GROUP BY 1, 2`,
      [days],
    ).catch(() => []),
    // 접수하지 않고 나간 사람마다 마지막 기록에서 비어 있던 필수 칸
    db.query(
      `WITH f AS (${FE}),
       quit AS (
         SELECT DISTINCT ON (l.form, l.visitor) l.form, l.missing FROM f l
         WHERE l.step = 'leave' AND NOT EXISTS (SELECT 1 FROM f d WHERE d.form = l.form AND d.visitor = l.visitor AND d.step = 'done')
         ORDER BY l.form, l.visitor, l.created_at DESC
       )
       SELECT form, trim(m) AS k, count(*)::int AS n FROM quit, unnest(string_to_array(coalesce(missing, '(모두 채움)'), ',')) AS m
       GROUP BY 1, 2 ORDER BY 3 DESC`,
      [days],
    ).catch(() => []),
  ]);
  const forms = (['personal', 'business'] as const).map((form) => {
    const step = (s: string) => n((steps as Row[]).find((r) => r.form === form && r.step === s)?.n);
    return {
      form,
      opened: n((opened as Row[]).find((r) => r.k === `/${form}`)?.n),
      start: step('start'), ready: step('ready'), submit: step('submit'), done: step('done'), fail: step('fail'), leave: step('leave'),
      quitMissing: (quitMissing as Row[]).filter((r) => r.form === form).map((r) => ({ k: String(r.k), n: n(r.n) })),
    };
  });

  // 제품 상세 주소(/products/id)는 제품 이름으로 보여 준다
  const productIds = [...new Set([...(pages as Row[]), ...clicks.map((c) => ({ k: c.path }))]
    .map((r) => String(r.k)).filter((k) => k.startsWith('/products/')).map((k) => k.slice(10)))];
  const names = new Map<string, string>(productIds.length
    ? ((await db`SELECT id, name FROM products WHERE id = ANY(${productIds})`.catch(() => [])) as Row[]).map((r) => [`/products/${r.id}`, String(r.name)])
    : []);

  // 방문이 없던 날·시간도 0으로 채운다
  const byKey = new Map((series as Row[]).map((r) => [String(r.k), r]));
  const keys: string[] = [];
  if (days === 1) {
    const hourNow = Number(new Date().toLocaleString('en-US', { timeZone: 'Asia/Seoul', hour: '2-digit', hour12: false })) % 24;
    for (let h = 0; h <= hourNow; h++) keys.push(String(h).padStart(2, '0'));
  } else {
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
      keys.push(d.slice(5));
    }
  }

  // 시·도 단위로 합친다 (같은 시·도의 코드가 두 개인 경우 포함)
  const regionMap = new Map<string, number>();
  for (const r of regions as Row[]) {
    const name = regionName(r.geo_country as string, r.geo_region as string) ?? '알 수 없음';
    regionMap.set(name, (regionMap.get(name) ?? 0) + n(r.n));
  }

  const t = (totals as Row[])[0] ?? {};
  const o = (orders as Row[])[0] ?? {};
  const list = (rows: unknown) => (rows as Row[]).map((r) => ({ k: String(r.k), n: n(r.n) }));

  return {
    days,
    visitors: n(t.visitors),
    views: n(t.views),
    visits: n(t.visits),
    orders: n(o.real),
    ordersWarn: n(o.warn),
    ordersBot: n(o.bot),
    adminViews: n((admin as Row[])[0]?.views),
    series: keys.map((k) => ({ k: days === 1 ? `${k}시` : k, visitors: n(byKey.get(k)?.visitors), views: n(byKey.get(k)?.views) })),
    sources: list(sources),
    regions: [...regionMap].map(([k, v]) => ({ k, n: v })).sort((a, b) => b.n - a.n).slice(0, 8),
    cities: list(cities).map((c) => ({ ...c, k: cityName(c.k) ?? c.k })),
    devices: list(devices),
    pages: list(pages).map((p) => ({ ...p, k: names.get(p.k) ? `제품 · ${names.get(p.k)}` : p.k })),
    kakaoClicks: clicks.filter((c) => c.kind === 'kakao').reduce((a, c) => a + n(c.n), 0),
    telClicks: clicks.filter((c) => c.kind === 'tel').reduce((a, c) => a + n(c.n), 0),
    clickPages: clicks.slice(0, 8).map((c) => {
      const path = String(c.path);
      const page = names.get(path) ? `제품 · ${names.get(path)}` : path;
      return { k: `${c.kind === 'kakao' ? '💬 카톡' : '📞 전화'} · ${page}`, n: n(c.n) };
    }),
    orderSources: list(orderSources),
    forms,
  };
}
