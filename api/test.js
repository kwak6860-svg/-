// "시험 알림" 버튼: 로그인한 본인의 기기에만 보낸다.
import { getAuth } from 'firebase-admin/auth';
import { push, start } from './_push.js';

const headers = {
  'Access-Control-Allow-Origin': 'https://kwak6860-svg.github.io',
  'Access-Control-Allow-Headers': 'authorization',
  'Access-Control-Allow-Methods': 'POST'
};
export const OPTIONS = () => new Response(null, { status: 204, headers });

export async function POST(request) {
  try { start(); } catch { return Response.json({ error: 'no-key' }, { status: 500, headers }); }
  let user;
  try { user = await getAuth().verifyIdToken((request.headers.get('authorization') || '').replace('Bearer ', '')); }
  catch { return Response.json({ error: 'login' }, { status: 401, headers }); }
  try { return Response.json(await push('test', user.uid), { headers }); }
  catch (e) { console.error(e); return Response.json({ error: 'send' }, { status: 500, headers }); }
}
