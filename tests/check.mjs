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
process.exit(bad ? 1 : 0);
