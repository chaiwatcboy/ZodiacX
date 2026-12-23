// ตรวจสูตรเลข 7 ตัว 9 ฐานกับผังที่ตีพิมพ์ โดยใช้โค้ดจริงจาก index.html
// รัน: node tests/check.mjs
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const from = html.indexOf('const r1 ='), to = html.indexOf('const allRows');
const body = html.slice(from, to);
const run = new Function('b', 'P', `
  const mod = (a, n) => ((a % n) + n) % n;
  const row = s => Array.from({ length: 7 }, (_, i) => mod(s - 1 + i, 7) + 1);
  ${body}
  return [r1, r2, r3, r4, r5, r6, r7, r8, r9].map(r => r.join(' '));`);
const charts = [
  // [วัน 1-7, เดือน 1-12, ปี 0 = ชวด, ฐาน 4 ถึง 9]
  ['myhora', 5, 2, 2, ['10 13 16 12 15 11 7', '3 6 2 5 1 4 7', '6 5 4 3 2 1 7', '5 3 1 6 4 2 7', '3 1 6 4 2 7 5', '7 2 4 6 1 3 5']],
  ['Pantip 38767725', 7, 4, 1, ['13 9 12 15 11 14 10', '6 2 5 1 4 7 3', '5 4 3 2 1 7 6', '3 1 6 4 2 7 5', '6 4 2 7 5 3 1', '6 1 3 5 7 2 4']]
];
let bad = 0;
for (const [name, d, m, y, want] of charts) {
  run({ dow: d - 1 }, { month: m, year: y }).slice(3).forEach((got, i) => {
    const ok = got === want[i]; if (!ok) bad++;
    console.log(ok ? 'ok  ' : 'FAIL', name, 'ฐาน', i + 4, got, ok ? '' : `ควรเป็น ${want[i]}`);
  });
}

// กราฟชีวิต: เทียบผังที่เผยแพร่ [แหล่ง, วัน 1-7, เดือน 1-12, ปี 0 = ชวด, คะแนน 12 ด้าน]
const g0 = html.indexOf('const lifeGraph ='), lifeGraph = new Function(html.slice(g0, html.indexOf('const BAND', g0)) + 'return lifeGraph;')();
for (const [name, d, m, z, want] of [
  ['MyHora 23 ต.ค. 2522', 3, 12, 7, '11 2 5 8 11 7 10 10 12 2 4 6'],
  ['Sanook 5 พ.ย. 2538', 1, 12, 11, '1 4 7 10 1 4 7 2 4 6 8 10'],
  ['Sanook 9 ส.ค. 2533', 5, 9, 6, '9 12 3 11 2 5 8 6 8 10 12 2']
]) {
  const got = lifeGraph(d, m, z).map(x => x.v).join(' '), ok = got === want; if (!ok) bad++;
  console.log(ok ? 'ok  ' : 'FAIL', 'กราฟชีวิต', name, got, ok ? '' : `ควรเป็น ${want}`);
}
// เลขมงคลตามทักษา: [วันเกิดเรียงตาม TAKSA, บริวาร เดช ศรี มนตรี กาลกิณี] เทียบตาราง PPTV
// ยกเว้นมนตรีของวันพุธ: PPTV พิมพ์ 1 แต่ตามวงทักษาคือจันทร์ = 2 (1 คืออุตสาหะ)
const PNUM = JSON.parse(html.match(/const PNUM = (\[[^\]]+\])/)[1]);
for (const [t, want] of [[0,'1 3 4 8 6'],[1,'2 4 7 6 1'],[2,'3 7 5 1 2'],[3,'4 5 8 2 3'],[4,'7 8 6 3 4'],[5,'5 6 1 4 7'],[7,'6 2 3 5 8']]) {
  const got = [0, 2, 3, 6, 7].map(i => PNUM[(t + i) % 8]).join(' '), ok = got === want; if (!ok) bad++;
  console.log(ok ? 'ok  ' : 'FAIL', 'เลขทักษา', t, got, ok ? '' : `ควรเป็น ${want}`);
}
// ปฏิทินจันทรคติ: เทียบวันพระและวันเพ็ญที่ตีพิมพ์ (horaworld 2569-2571, MyHora 2443 2540 2557, MyHora 2487, hora.in.th 2533)
const part = (a, b) => html.slice(html.indexOf(a), html.indexOf(b));
const L = new Function(`const mod = (a, n) => ((a % n) + n) % n; const TMONTH = [];
  ${part('  // ปฏิทินจันทรคติไทยตามเกณฑ์', '  function autoFillLunar(){')} return { thaiDate, thaiLunar, thaloengSok, dayNo };`)();
const check = (name, got, want) => { const ok = got === want; if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', name, ok ? '' : `${got}\n ควรเป็น ${want}`); };
const HOLY = {
  2026: '3/1 11/1 18/1 26/1 2/2 10/2 16/2 24/2 3/3 11/3 18/3 26/3 2/4 10/4 16/4 24/4 1/5 9/5 16/5 24/5 31/5 8/6 14/6 22/6 29/6 7/7 14/7 22/7 29/7 6/8 13/8 21/8 28/8 5/9 11/9 19/9 26/9 4/10 11/10 19/10 26/10 3/11 9/11 17/11 24/11 2/12 9/12 17/12 24/12',
  2027: '1/1 7/1 15/1 22/1 30/1 6/2 14/2 21/2 1/3 7/3 15/3 22/3 30/3 6/4 14/4 21/4 29/4 5/5 13/5 20/5 28/5 4/6 12/6 19/6 27/6 3/7 11/7 18/7 26/7 2/8 10/8 17/8 25/8 31/8 8/9 15/9 23/9 30/9 8/10 15/10 23/10 29/10 6/11 13/11 21/11 28/11 6/12 13/12 21/12 27/12',
  2028: '4/1 11/1 19/1 26/1 3/2 10/2 18/2 24/2 3/3 10/3 18/3 25/3 2/4 9/4 17/4 23/4 1/5 8/5 16/5 23/5 31/5 7/6 15/6 21/6 29/6 6/7 14/7 21/7 29/7 5/8 13/8 19/8 27/8 3/9 11/9 18/9 26/9 3/10 11/10 17/10 25/10 1/11 9/11 16/11 24/11 1/12 9/12 15/12 23/12 30/12'
};
const days = y => { const a = []; for (let t = Date.UTC(y, 0, 1); new Date(t).getUTCFullYear() === y; t += 864e5) { const d = new Date(t); a.push([y, d.getUTCMonth() + 1, d.getUTCDate()]); } return a; };
for (const y in HOLY) check(`วันพระ พ.ศ. ${+y + 543}`, days(+y).filter(d => L.thaiDate(...d).holy).map(d => `${d[2]}/${d[1]}`).join(' '), HOLY[y]);
const FULL = { // วันขึ้น 15 ค่ำ ตามลำดับเดือน
  1900: '15/1=2 14/2=3 15/3=4 14/4=5 13/5=6 12/6=7 11/7=8 10/8=9 8/9=10 8/10=11 6/11=12 6/12=1',
  1944: '9/1=2 8/2=3 8/3=4 7/4=5 6/5=6 5/6=7 4/7=8 3/8=8 2/9=9 1/10=10 31/10=11 29/11=12 29/12=1',
  1990: '10/1=2 9/2=3 10/3=4 9/4=5 8/5=6 7/6=7 7/7=8 6/8=9 4/9=10 4/10=11 2/11=12 2/12=1 31/12=2',
  1997: '22/1=2 21/2=3 22/3=4 21/4=5 20/5=6 19/6=7 19/7=8 18/8=9 16/9=10 16/10=11 14/11=12 14/12=1',
  2014: '15/1=2 14/2=3 15/3=4 14/4=5 13/5=6 12/6=7 11/7=8 10/8=9 8/9=10 8/10=11 6/11=12 6/12=1'
};
for (const y in FULL) check(`วันเพ็ญ พ.ศ. ${+y + 543}`, days(+y).map(d => [d, L.thaiDate(...d)]).filter(([, t]) => t.wax && t.kham === 15).map(([d, t]) => `${d[2]}/${d[1]}=${t.month}`).join(' '), FULL[y]);
check('เถลิงศก 2570', L.thaloengSok(1389), L.dayNo(2027, 4, 16));

// วันดี: เทียบรายการที่เผยแพร่ (LINE TODAY 2570, Bangkok Motorhaus ม.ค. 2570)
const R = new Function(`const mod = (a, n) => ((a % n) + n) % n; const TMONTH = [], P = null, DAYS = [], TAKSA = [], info = () => {};
  ${part('  const TROP =', '  /* ================= สุ่มแบบคงที่รายวัน')}
  ${part('  // ปฏิทินจันทรคติไทยตามเกณฑ์', '  function autoFillLunar(){')}
  ${part('  // ค่ำของแต่ละวัน เริ่มวันอาทิตย์', '  const LV = {best')} return { dayRule, festival };`)();
const with_ = (y, k) => days(y).map(d => [d, R.dayRule(...d)]).filter(([, r]) => r.good.includes(k) || r.bad.includes(k) || r.fest === k).map(([d]) => `${d[2]}/${d[1]}`).join(' ');
// LINE TODAY ตัดวันที่ตรงกับดิถีมหาสูญออก
const sun = with_(2027, 'ดิถีมหาสูญ').split(' ');
check('อำมฤตโชค 2570', with_(2027, 'อำมฤตโชค').split(' ').filter(x => !sun.includes(x)).join(' '), '8/1 25/1 14/2 2/3 16/3 27/3 21/5 7/6 22/7 27/7 4/8 7/8 1/10 18/10 1/11 21/11 2/12 7/12 18/12');
const jan = k => with_(2027, k).split(' ').filter(x => x.endsWith('/1')).map(x => +x.split('/')[0]).join(' ');
check('ดิถีพิฆาต ม.ค. 2570', jan('ดิถีพิฆาต'), '1 2 4 15 16 18 28');
check('ราชาโชค ม.ค. 2570', jan('ราชาโชค'), '8 13 25');
check('ธงชัย ม.ค. 2570', jan('วันธงชัย'), '4 11 18 25');
check('อุบาทว์ ม.ค. 2570', jan('วันอุบาทว์'), '3 10 17 24 31');
check('ธงชัยหลังเถลิงศก', with_(2027, 'วันธงชัย').split(' ').filter(x => x.endsWith('/5')).join(' '), '6/5 13/5 20/5 27/5');
for (const [n, a, b] of [['วันมาฆบูชา', '3/3', '21/2'], ['วันวิสาขบูชา', '31/5', '20/5'], ['วันอาสาฬหบูชา', '29/7', '18/7'], ['วันเข้าพรรษา', '30/7', '19/7'], ['วันออกพรรษา', '26/10', '15/10'], ['วันลอยกระทง', '24/11', '13/11']]) {
  check(n + ' 2569', with_(2026, n), a); check(n + ' 2570', with_(2027, n), b);
}
process.exit(bad ? 1 : 0);
