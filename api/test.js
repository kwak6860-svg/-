// "시험 알림" 버튼: 로그인한 본인의 기기에만 보낸다.
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { push, start } from './_push.js';

const headers = {
  'Access-Control-Allow-Origin': 'https://kwak6860-svg.github.io',
  'Access-Control-Allow-Headers': 'authorization',
  'Access-Control-Allow-Methods': 'POST'
};
// 구글이 발급한 우리 앱의 로그인 증명인지 확인하고, 누구인지 돌려준다
const PROJECT = 'something-6c4a2';
const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));
async function whoIs(request) {
  const token = (request.headers.get('authorization') || '').replace('Bearer ', '');
  const { payload } = await jwtVerify(token, keys, { issuer: 'https://securetoken.google.com/' + PROJECT, audience: PROJECT, algorithms: ['RS256'] });
  if (!payload.sub) throw new Error('no user');
  return payload.sub;
}

export const OPTIONS = () => new Response(null, { status: 204, headers });

export async function POST(request) {
  try { start(); } catch { return Response.json({ error: 'no-key' }, { status: 500, headers }); }
  let uid;
  try { uid = await whoIs(request); }
  catch { return Response.json({ error: 'login' }, { status: 401, headers }); }
  try { return Response.json(await push('test', uid), { headers }); }
  catch (e) { console.error(e); return Response.json({ error: 'send' }, { status: 500, headers }); }
}
