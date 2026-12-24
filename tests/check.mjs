// ตรวจสูตรเลข 7 ตัว 9 ฐานกับผังที่ตีพิมพ์ โดยใช้โค้ดจริงจาก index.html
// รัน: node tests/check.mjs
import { readFileSync, readdirSync } from 'node:fs';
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
  ${part('  // ปฏิทินจันทรคติไทยตามเกณฑ์', '  function autoFillLunar(){')} return { thaiDate, thaiLunar };`)();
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

// ฤกษ์พรหมประสิทธิ์: เทียบปฏิทินของวัดทุกวันทั้งปี (มี.ค. = ช่องที่ 3 ฯลฯ คั่นเดือนด้วย |)
const R = new Function(`const TMONTH = [], DAY2T = [0, 1, 2, 3, 5, 7, 4], store = { getItem: () => null };
  ${part('  // ปฏิทินจันทรคติไทยตามเกณฑ์', '  function autoFillLunar(){').replace(/const mod[^\n]*\n/, '')} const mod = (a, n) => ((a % n) + n) % n;
  ${part('  // สายหลวงพ่อฤาษี', '  const LV = {best')} return { dayRule, festival, roekOf, thaiDate, templeOn, TY, findDays, parseAsk, icsFile, readLink };`)();
for (const f of readdirSync(new URL('../temple/', import.meta.url))) R.TY[parseInt(f) - 543] = JSON.parse(readFileSync(new URL('../temple/' + f, import.meta.url), 'utf8'));
const pick = (y, f) => Array.from({ length: 12 }, (_, m) => days(y).filter(d => d[1] === m + 1).map(d => [d[2], f(...d)]).filter(x => x[1]).map(x => x[0] + (x[1] === true ? '' : x[1])).join(' ')).join('|');
const slot = (ed, f) => (y, m, d) => { const w = new Date(Date.UTC(y, m - 1, d)).getUTCDay(), t = R.thaiDate(y, m, d); return f(R.roekOf(w, t, ed), t, w); };
const mark = { 'อมฤตโชค': 'A', 'มหาสิทธิโชค': 'M', 'สิทธิโชค': 'S' };
check('วัดท่าซุง 2569 วันฤกษ์', pick(2026, slot('ts', r => !!r.name)), '2 11 22 27|4 7 13 18 21 27|12 13 23 30|3 9 17 23|4 15 24|4 9 18 23|1 4 10 23 24|3 10 14 20 31|11 14 25|4 15 20 28 31|6 11 14 20|3 4 14 21 25 31');
check('วัดท่าซุง 2569 วันห้าม', pick(2026, slot('ts', r => r.ban)), '||10 15 27|13 27|6 7 9||21 26|7 24|2 3 5 16 17 19|||1 6 18');
check('วัดท่าขนุน 2570', pick(2027, slot('kn', (r, t, w) => (mark[r.name] || '') + (r.rich ? 'R' : '') + (r.ban ? 'X' : '') + (t.holy ? 'p' : ''))), '1p 4X 7p 8AR 14M 15p 18X 22p 25A 28X 30Xp|6Mp 10M 14Ap 21p 24X 25A|1p 2A 3S 7Mp 10X 11A 15p 16A 17S 21M 22p 24AR 27A 30p|2SR 6p 10SR 13X 14p 15S 16M 18X 20S 21p 26S 29p 30X|2S 3M 4MR 5p 10S 13p 14X 16S 17M 18MR 20p 21AR 27M 28p 31X|4p 7A 10X 12Xp 19Mp 23M 27Ap|3p 7M 11Ap 18p 21X 22A 26p 27A 28S|1M 2p 4AR 7A 10p 13SR 17p 21SR 24X 25p 26S 27M 29X 31Sp|4SR 7X 8p 9S 10M 12X 14S 15p 20S 23p 24X 26S 27M 28MR 30p|1AR 7M 8p 11X 15p 18A 21X 23Xp 29p|1A 4X 6Xp 13Mp 17M 21Ap 28p|1X 2A 6p 7A 8S 12M 13p 15AR 18A 21p 24SR 27p 29AR');
// งานวัดเขาวง 2570 จากภาพปฏิทินของวัด (c = สวดพระคาถาเงินล้าน, t = งานอื่น) และปีอื่นต้องไม่มี
check('งานวัดเขาวง 2570', pick(2027, (y, m, d) => R.templeOn(y, m, d).map(e => e.icon === '📿' ? 'c' : 't').join('')), '1t 9c|13c|13c 27t|10c|8c 23t 24t 25t 26t 27t 28t 29t 30t 31t|1t 13c|10c|7tc|11c|9c 16t|13c|11c 18t 31t');
check('งานวัดเขาวง ปีอื่น', [2026, 2028].map(y => pick(y, (...a) => R.templeOn(...a).length > 0).replace(/\|/g, '')).join(''), '');
// วัดเขาวง: อ่านจากภาพปฏิทินของวัดครบ 12 เดือน ('5' = จุดม่วงวันเสาร์ห้า)
// ภาพต่างจากกฎสองจุด น่าจะพิมพ์คลาด: 2 เม.ย. ไม่มีจุดมหาเศรษฐี (ศุกร์ 11 ค่ำวันอื่นมี) และ 4 ก.ย. พิมพ์สองดาว (เสาร์ 4 ค่ำวันอื่นหนึ่งดาว)
check('วัดเขาวง 2570', pick(2027, slot('kw', (r, t, w) => w === 6 && t.kham === 5 ? '5' : (mark[r.name] || '') + (r.rich ? 'R' : '') + (r.ban ? 'X' : ''))), '4X 8AR 14M 18X 25A 27X 28X 30X|6M 10M 14A 25A|2A 3S 7M 11A 16A 17S 21M 24AR 275|2SR 10SR 13X 15S 16M 18X 20S 26S 30X|2S 3M 4MR 10S 14X 16S 17M 18MR 21AR 27M 31X|7A 9X 10X 12X 19M 23M 27A|7M 11A 22A 27A 28S|1M 4AR 75 13SR 21SR 24X 26S 27M 29X 31S|4SR 7X 9S 10M 12X 14S 20S 24X 26S 27M 28MR|1AR 7M 11X 18A 20X 21X 23X|1A 3X 4X 6X 13M 17M 21A|2A 7A 8S 12M 15AR 185 24SR 29AR');
const notes = { 'บารมีแก่กล้า': '14/2 27/6 11/7 21/11', 'เจ้านายคน': '7/3 21/3 1/8 12/12', 'เกียรติสูง': '2/5 16/5 26/9', 'งานด้านต่างประเทศ': '2/3 16/3 27/7 7/12', 'ชีวิตหักเหไปในทางดี': '4/5 18/5 28/9', 'ฝีมือด้านช่าง': '20/4 31/8 14/9', 'ศาสตร์ลึกลับ': '15/4 26/8 9/9', 'ให้คุณพิเศษ': '8/1 21/5 1/10', 'หาเงินเก่ง ใช้เก่ง': '16/4 27/8 10/9', 'มีเงิน ย้ายบ้านบ่อย': '2/4 13/8 24/12' };
for (const n in notes) check('คำกำกับ ' + n, days(2027).filter(d => R.dayRule(...d, 0, 'kw').r.note === n).map(d => `${d[2]}/${d[1]}`).join(' '), notes[n]);
check('เสาร์ห้า เขาวง', days(2027).filter(d => { const r = R.dayRule(...d, 0, 'kw'); return r.dow === 6 && r.t.kham === 5 && r.lv === 'bad'; }).map(d => `${d[2]}/${d[1]}`).join(' '), '27/3 7/8 18/12');
// วัดท่าซุง 2570: อ่านจากภาพปฏิทินของทีมงานเว็บวัดท่าซุงครบ 12 เดือน (o = วงกลมวันฤกษ์, X = วันห้าม) และวันพระ
{
  const got = f => { const m = Array.from({ length: 12 }, () => []); for (const d of days(2027)) { const s = f(R.dayRule(...d, 0, 'ts')); if (s) m[d[1] - 1].push(d[2] + (s === true ? '' : s)); } return m.map(x => x.join(' ')).join('|'); };
  check('วัดท่าซุง 2570', got(r => r.r.ban ? 'X' : r.r.name ? 'o' : ''), '4X 8o 14o 18X 25o 27X 28X 30X|5o 14o 21o 25o|2o 11o 16o 24o 27o|2o 13X 15o 16o 18X 26o 30X|3o 10o 14X 17o 21o 27o 31X|7o 9X 10X 12X 18o 27o|11o 22o 27o|4o 7o 13o 24X 26o 27o 29X|7X 9o 10o 12X 20o 24X 27o|1o 7o 11X 18o 20X 21X 23X 29o|1o 3X 4X 6X 12o 21o|2o 7o 15o 18o 24o 29o');
  const sun15 = y => days(y).filter(d => { const r = R.dayRule(...d, 0, 'ts'); return r.dow === 0 && r.t.kham === 15; }).map(d => `${d[2]}/${d[1]}`).join(' ');
  check('อาทิตย์ 15 ค่ำ', sun15(2026) + '|' + sun15(2027), '18/1 31/5 11/10|21/2 18/7 28/11'); // มีวงเฉพาะ 21/2/2570
  check('วันพระ ท่าซุง 2570', got(r => !!r.t.holy), '1 7 15 22 30|6 14 21|1 7 15 22 30|6 14 21 29|5 13 20 28|4 12 19 27|3 11 18 26|2 10 17 25 31|8 15 23 30|8 15 23 29|6 13 21 28|6 13 21 27');
}
check('เสาร์ห้า ท่าซุง', pick(2026, (y, m, d) => { const r = R.dayRule(y, m, d, 0, 'ts'); return r.dow === 6 && r.t.kham === 5 && r.lv === 'bad'; }), '|7 21|||||4|||31|14|');
check('ห้ามขึ้นบ้านใหม่วันอาทิตย์', days(2027).every(d => { const r = R.dayRule(...d, 3, 'kw'); return r.dow !== 0 || r.lv === 'bad'; }), true);
check('ห้ามแต่งงานวันพฤหัสบดี', days(2027).every(d => { const r = R.dayRule(...d, 4, 'ts'); return r.dow !== 4 || r.lv === 'bad'; }), true);
const with_ = (y, k) => days(y).filter(d => R.dayRule(...d).fest === k).map(d => `${d[2]}/${d[1]}`).join(' ');
for (const [n, a, b] of [['วันมาฆบูชา', '3/3', '21/2'], ['วันวิสาขบูชา', '31/5', '20/5'], ['วันอาสาฬหบูชา', '29/7', '18/7'], ['วันเข้าพรรษา', '30/7', '19/7'], ['วันออกพรรษา', '26/10', '15/10'], ['วันลอยกระทง', '24/11', '13/11']]) {
  check(n + ' 2569', with_(2026, n), a); check(n + ' 2570', with_(2027, n), b);
}
// ตัวหาวัน: ฤกษ์ต้องมาก่อนวันเกิดเสมอ และตรงเงื่อนไขทุกวัน
{
  const base = { from: '2027-02-01', to: '2027-03-31', p: 2, dows: [0, 6], people: [], avoid: false }, L = (o, ed = 'ts') => R.findDays({ ...base, ...o }, ed).map(x => x.s.slice(5)).join(' ');
  check('หาวัน ออกรถ ก.พ.-มี.ค. เสาร์อาทิตย์ ท่าซุง', L({}), '02-14 02-21');
  check('หาวัน ขึ้นบ้านใหม่ ไม่มีวันอาทิตย์', String(R.findDays({ ...base, p: 3, dows: [0, 1, 2, 3, 4, 5, 6] }, 'kn').some(x => x.r.dow === 0)), 'false');
  check('หาวัน แต่งงาน ไม่มีพฤหัส เสาร์', String(R.findDays({ ...base, p: 4, dows: [0, 1, 2, 3, 4, 5, 6] }, 'kw').some(x => [4, 6].includes(x.r.dow))), 'false');
  check('หาวัน ทำบุญ = วันพระ', L({ p: 5, dows: [0, 1, 2, 3, 4, 5, 6], to: '2027-02-28' }), '02-06 02-14 02-21');
  // เกิดวันอาทิตย์: วันศุกร์เป็นกาลกิณี ต้องไม่ดันฤกษ์สูงลงไปอยู่ใต้ฤกษ์ต่ำ แต่ตัดออกได้เมื่อเลือก
  const sun = [{ name: 'ก', t: 0 }], all = { p: 0, dows: [0, 1, 2, 3, 4, 5, 6], people: sun, from: '2027-01-01', to: '2027-12-31' }, r = R.findDays({ ...base, ...all }, 'ts');
  check('ฤกษ์มาก่อนวันเกิด', String(r.every((x, i) => !i || r[i - 1].rank >= x.rank) && r.some(x => x.bad.length)), 'true');
  check('ตัดวันกาลกิณี', String(R.findDays({ ...base, ...all, avoid: true }, 'ts').every(x => x.r.dow !== 5)), 'true');
  check('หาวัน ไม่มีวันห้ามปน', String(['ts', 'kn', 'kw'].every(ed => [0, 1, 2, 3, 4].every(p => R.findDays({ ...base, ...all, p }, ed).every(x => !x.r.r.ban && !(x.r.dow === 6 && x.r.t.kham === 5))))), 'true');
}
// อ่านประโยค [ข้อความ, เรื่อง, ช่วง, วันในสัปดาห์, คน] โดยวันนี้ = 24 ธ.ค. 2569 (พฤหัส)
for (const [s, ...want] of [
  ['ออกรถ ก.พ.–มี.ค. เสาร์อาทิตย์', 2, '2027-02-01>2027-03-31', '06', ''],
  ['ออกรถ กพ-มีค เฉพาะเสาร์อาทิตย์', 2, '2027-02-01>2027-03-31', '06', ''],
  ['แต่งงานเดือนหน้า วันอาทิตย์', 4, '2027-01-01>2027-01-31', '0', ''],
  ['ขึ้นบ้านใหม่ พฤษภาคม 2570', 3, '2027-05-01>2027-05-31', '', ''],
  ['เปิดร้านภายใน 2 เดือน ไม่เอาวันจันทร์', 1, '2026-12-24>2027-02-22', '023456', ''],
  ['ทำบุญอาทิตย์หน้า', 5, '2026-12-28>2027-01-03', '', ''],
  ['ทำบุญบ้าน ธ.ค.', 5, '2026-12-24>2026-12-31', '', ''],
  ['ซื้อรถปีหน้า จันทร์ถึงศุกร์', 2, '2027-01-01>2027-12-31', '12345', ''],
  ['แต่งงาน พ.ย. ถึง ก.พ.', 4, '2027-11-01>2028-02-29', '', ''],
  ['ออกรถ ธ.ค. - ม.ค.', 2, '2026-12-24>2027-01-31', '', ''],
  ['ออกรถให้สมคิด', 2, '', '', '0'],
  ['ขึ้นบ้านใหม่ ๒๕๗๐ ทุกคน', 3, '2027-01-01>2027-12-31', '', '01'],
  ['ออกรถ ม.ค. 2569', 2, 'past', '', ''],
  ['สวัสดี', '', '', '', '']
]) {
  const r = R.parseAsk(s, '2026-12-24', ['สมคิด', 'จันทร์เพ็ญ']);
  check('อ่าน "' + s + '"', [r.p ?? '', r.past ? 'past' : r.from ? r.from + '>' + r.to : '', (r.dows || []).join(''), (r.who || []).join('')].join(' | '), want.join(' | '));
}
// ไฟล์ปฏิทิน: บรรทัดไม่เกิน 75 ไบต์ จบด้วย CRLF และคลี่กลับได้เหมือนเดิม
{
  const title = '★★★ อมฤตโชค · ออกรถ, บ้าน; ทดสอบข้อความภาษาไทยยาวๆ เพื่อให้ต้องพับบรรทัด', f = R.icsFile([{ id: 'x', from: '2027-05-23', to: '2027-05-25', title, desc: 'ก\nข' }], -5, '20261224T000000Z'), un = f.replace(/\r\n /g, '');
  check('ics ความยาวบรรทัด', String(f.split('\r\n').every(l => Buffer.byteLength(l) <= 75) && !/[^\r]\n/.test(f)), 'true');
  check('ics เนื้อหา', String(['DTSTART;VALUE=DATE:20270523', 'DTEND;VALUE=DATE:20270526', 'TRIGGER:-PT5H', 'DESCRIPTION:ก\\nข', 'SUMMARY:' + title.replace(/([,;])/g, '\\$1')].every(x => un.split('\r\n').includes(x))), 'true');
}
for (const [h, want] of [['#cal/2027-02-14/2/kw', '2027 2 14 2 kw'], ['#cal/2027-2-14', '2027 2 14 0 '], ['#cal/2027-02-30/2/ts', ''], ['#cal/2027-02-14/9/ts', ''], ['#cal', ''], ['#cal/2027-02-14/2/ts<script>', '']]) { const r = R.readLink(h); check('ลิงก์ ' + h, r ? [r.y, r.m, r.d, r.p, r.ed].join(' ') : '', want); }
// ไฟล์รายปีทุกไฟล์ต้องรูปแบบถูกและวันที่มีจริง
for (const y in R.TY) {
  const T = R.TY[y], last = m => new Date(Date.UTC(+y, m, 0)).getUTCDate();
  check(`temple/${+y + 543}.json`, String(T.year === +y + 543 && T.verified.every(k => ['ts', 'kn', 'kw'].includes(k)) && T.events.every(e => e.m >= 1 && e.m <= 12 && e.d >= 1 && e.to >= e.d && e.to <= last(e.m) && e.name && e.icon)), 'true');
}
process.exit(bad ? 1 : 0);
