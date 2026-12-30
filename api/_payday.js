// 이번 달 알림을 보낼 날짜 계산: 17일, 쉬는 날이면 직전 평일
const DAY = 17;

const ymd = d => d.toISOString().slice(0, 10);
export const koreaDate = time => ymd(new Date(time.getTime() + 9 * 3600e3));

// 정부 월력요항을 정리한 공휴일 목록(대체공휴일 포함)을 연도별로 받아 온다
export async function holidays(year) {
  try {
    const r = await fetch(`https://holidays.hyunbin.page/${year}.json`, { signal: AbortSignal.timeout(5000) });
    const list = await r.json();
    if (r.ok && Object.keys(list).some(d => d.startsWith(year + '-'))) return list;
  } catch {}
  // 받지 못하면 함께 설치된 목록을 쓰고, 그 연도도 없으면 주말만 거른다
  try { return await (await import('@hyunbinseo/holidays-kr')).getHolidayPreset(String(year)); }
  catch { console.error(year + '년 공휴일 정보가 없어 주말만 거릅니다.'); return {}; }
}

export function payday(month, off) { // month: '2027-01'
  const d = new Date(`${month}-${DAY}T00:00:00Z`);
  while ([0, 6].includes(d.getUTCDay()) || ymd(d) in off) d.setUTCDate(d.getUTCDate() - 1);
  return ymd(d);
}
