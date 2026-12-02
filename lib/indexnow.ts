// lib/indexnow.ts — 관리자에서 고친 페이지를 빙(→ ChatGPT 검색)에 바로 알린다 (IndexNow)
import { after } from 'next/server';

const HOST = 'www.jowon-kgc.com';
/** public/ 아래 같은 이름의 .txt 파일이 이 키를 담고 있어야 IndexNow가 소유를 확인한다 */
export const INDEXNOW_KEY = 'c125c236258f56bae4f872d80106c673';

export async function submitIndexNow(paths: string[]) {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: INDEXNOW_KEY,
      keyLocation: `https://${HOST}/${INDEXNOW_KEY}.txt`,
      urlList: paths.map((p) => `https://${HOST}${p}`),
    }),
  });
  return res.status;
}

/** 운영 사이트에서만, 응답을 보낸 뒤에 조용히 알린다 (실패해도 저장에는 영향 없음) */
export function pingIndexNow(paths: string[]) {
  if (process.env.VERCEL_ENV !== 'production') return;
  try {
    after(() => submitIndexNow(paths).catch(() => {}));
  } catch { /* 요청 밖에서 호출되면 무시 */ }
}
