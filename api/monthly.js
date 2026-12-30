// 매달 7~17일 아침 8시(한국 시간)에 Vercel이 실행하고, 보낼 날에만 알림을 보낸다. 밖에서는 부를 수 없다.
import { handleSchedule } from '@vercel/schedules';
import { holidays, koreaDate, payday } from './_payday.js';
import { push } from './_push.js';

export const POST = handleSchedule(async run => {
  const today = koreaDate(run.scheduledAt), month = today.slice(0, 7);
  const day = payday(month, await holidays(month.slice(0, 4)));
  if (today !== day) return console.log(`오늘은 ${today}, 이번 달 알림은 ${day}`);
  // 같은 달 알림은 이름표(tag)가 같아서, 두 번 도착해도 하나만 보인다
  const result = await push('monthly-' + month);
  console.log('매달 알림:', result);
  if (result.failed && !result.sent) throw new Error('알림을 하나도 보내지 못했습니다.');
});
