// 매주 월요일 새벽 4시(한국 시간)에 Vercel이 실행해, 가계부 전체를 비공개 보관함에 복사한다. 밖에서는 부를 수 없다.
import { handleSchedule } from '@vercel/schedules';
import { del, get, list, put } from '@vercel/blob';
import { getFirestore } from 'firebase-admin/firestore';
import { koreaDate } from './_payday.js';
import { start } from './_push.js';
import { extra } from './_keep.js';

const FOLDER = 'backup/';

export const POST = handleSchedule(async run => {
  start();
  const db = getFirestore(), copy = { date: koreaDate(run.scheduledAt) };
  for (const name of ['entries', 'members', 'fixed']) copy[name] = (await db.collection(name).get()).docs.map(d => ({ id: d.id, ...d.data() }));

  const path = `${FOLDER}${copy.date}.json`, text = JSON.stringify(copy);
  await put(path, text, { access: 'private', contentType: 'application/json', allowOverwrite: true });
  // 다시 읽어서 똑같을 때만 옛 사본을 지운다
  const saved = await get(path, { access: 'private', useCache: false });
  if (saved?.statusCode !== 200 || await new Response(saved.stream).text() !== text) throw new Error('저장한 사본이 원본과 다릅니다.');

  const { blobs } = await list({ prefix: FOLDER });
  const old = copy.entries.length ? extra(blobs.map(b => b.pathname)) : []; // 내역이 갑자기 비었다면 옛 사본을 하나도 지우지 않는다
  if (old.length) await del(old);
  console.log(`백업 완료: 내역 ${copy.entries.length}건, 사본 ${blobs.length - old.length}개`);
});
