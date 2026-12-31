// 지워도 되는 옛 사본 고르기: 최근 8개는 모두, 그보다 오래된 것은 한 달에 하나씩 12개월치만 남긴다
const WEEKS = 8, MONTHS = 12;

export function extra(paths) { // 'backup/2027-01-04.json'
  const older = paths.filter(p => /\d{4}-\d\d-\d\d\.json$/.test(p)).sort().reverse().slice(WEEKS);
  const months = new Set();
  return older.filter(p => {
    const month = p.slice(-15, -8);
    if (months.has(month) || months.size >= MONTHS) return true;
    months.add(month); return false;
  });
}
