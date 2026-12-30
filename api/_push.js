// 알림을 보내는 공통 코드 (Vercel 서버에서만 실행)
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';

// ── 바꾸기 쉬운 설정 ── (보내는 날짜는 _payday.js, 시각은 vercel.json에 있다)
const TITLE = '가계부';
const TEXT = '아싸~ 오늘은 신나는 월급날💰';

// 비밀 열쇠는 코드에 적지 않고 Vercel 설정(FIREBASE_SERVICE_ACCOUNT)에서 읽는다
export function start() {
  if (!getApps().length) initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
}

// uid를 주면 그 사람의 기기에만, 없으면 알림을 켠 모든 기기에 보낸다
export async function push(tag, uid) {
  start();
  const devices = getFirestore().collection('devices');
  const { docs } = await (uid ? devices.where('uid', '==', uid) : devices).get();
  if (!docs.length) return { sent: 0, failed: 0 };
  const { responses } = await getMessaging().sendEach(docs.map(d => ({
    fid: d.id,
    data: { title: TITLE, body: TEXT, tag },
    webpush: { headers: { TTL: '86400', Urgency: 'high' } }
  })));
  // 앱을 지우는 등 더는 받을 수 없는 기기는 목록에서 뺀다
  await Promise.all(responses.map((r, i) => GONE.includes(r.error?.code) && docs[i].ref.delete()));
  const bad = responses.filter(r => !r.success);
  if (bad.length) console.error('알림 실패:', bad.map(r => r.error?.code).join(', '));
  return { sent: responses.length - bad.length, failed: bad.length };
}
const GONE = ['messaging/installation-id-not-registered', 'messaging/registration-token-not-registered'];
