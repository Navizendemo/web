// Creates one "complete course details" PDF per course from data/courses.json into downloads/.
//   Needs Playwright with Chromium:   npm install playwright && npx playwright install chromium   (run inside scripts/)
//   Run:   node scripts/build-courses.js && node scripts/build-pdfs.js
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { data, title, pdfName, dash } = require('./build-courses.js');

const root = path.join(__dirname, '..');
const out = path.join(root, 'downloads');
fs.mkdirSync(out, { recursive: true });
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const logo = pathToFileURL(path.join(root, 'images', 'logo.svg')).href;
const font = pathToFileURL(path.join(root, 'fonts', 'sora-latin-wght-normal.woff2')).href;
const TBC = '<i class="tbc">Shared at counselling</i>';

function html(c) {
  const d = c.details, band = data.bands[c.band], T = title(c), m = data.defaults.batches;
  const row = (k, v) => '<tr><th>' + k + '</th><td>' + v + '</td></tr>';
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(T)} - Course details</title><style>
@font-face{font-family:Sora;src:url("${font}") format("woff2");font-weight:100 800}
@page{size:A4;margin:14mm 13mm 16mm}
*{box-sizing:border-box}body{font:9.6pt/1.5 Sora,Arial,sans-serif;color:#141b34;margin:0}
header{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #f47920;padding-bottom:9px}
header img{height:40px}header span{font-size:8pt;color:#5b6485;text-align:right}
.hero{background:#142763;color:#fff;border-radius:12px;padding:16px 20px;margin:14px 0}
.hero small{color:#f6b26b;font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:7.5pt}
.hero h1{margin:3px 0 6px;font-size:22pt}.hero p{margin:0;font-size:9.4pt;color:#dfe4f7}
h2{font-size:12pt;color:#243f95;margin:16px 0 6px;border-left:4px solid #f47920;padding-left:8px;break-after:avoid}
table{width:100%;border-collapse:collapse}th,td{text-align:left;vertical-align:top;padding:6px 9px;border:1px solid #e3e6f0}
th{width:31%;background:#f2f4fb;font-weight:600;color:#142763;font-size:9pt}
.tbc{font-style:normal;color:#5b6485;border:1px dashed #b9bfd6;border-radius:99px;padding:0 9px;font-size:8.6pt}
.subj{break-inside:avoid;margin-bottom:8px}.subj b{color:#142763}.subj ul{columns:2;margin:3px 0 0;padding-left:16px}.subj li{margin-bottom:2px}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.steps div{border:1px solid #e3e6f0;border-radius:8px;padding:7px 9px;break-inside:avoid}
.steps b{display:block;color:#f47920;font-size:8pt}.steps span{font-size:8.6pt;color:#5b6485}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cols ul{margin:0;padding-left:16px}
footer{margin-top:16px;padding:10px 14px;background:#f7f6f2;border-radius:10px;font-size:8.6pt;break-inside:avoid}
</style></head><body>
<header><img src="${logo}"><span>Admissions open for ${data.session.replace('-', '–')}<br>${data.phone} · ${data.email}</span></header>
<div class="hero"><small>${esc(dash(band.short))}</small><h1>${esc(T)}</h1><p>${esc(c.intro)}</p></div>

<h2>Course at a glance</h2>
<table>
${row('Programme', esc(T) + ' · ' + esc(band.tagline))}
${row('Academic session', data.session.replace('-', '–'))}
${row('Course duration', esc(dash(d.duration)))}
${row('Total teaching hours', d.totalHours ? esc(d.totalHours) : TBC)}
${row('Classes per week', d.weeklyClasses ? esc(d.weeklyClasses) + (d.classDuration ? ' · ' + esc(d.classDuration) + ' each' : '') : TBC)}
${row('Offline batches', esc(m.offline))}
${row('Online batches', esc(m.online) + '. Recorded sessions for revision.')}
${row('Tests', (d.tests ? esc(d.tests) + '. ' : '') + 'Regular tests, each followed by detailed analysis' + (d.tests ? '' : ' (number of tests: ' + TBC + ')'))}
${row('Practice papers', (d.practicePapers ? esc(d.practicePapers) : TBC) + ' · structured practice for every chapter')}
${row('Parent meetings and reports', (d.parentMeetings ? esc(d.parentMeetings) + '. ' : '') + 'Data-driven progress reports shared with parents' + (d.parentMeetings ? '' : ' (meeting schedule: ' + TBC + ')'))}
${row('Doubts and remedial', 'Every doubt cleared. Targeted remedial support.')}
</table>

<h2>Topics covered</h2>
${d.subjects.map((s) => '<div class="subj"><b>' + esc(s[0]) + '</b><ul>' + s[1].map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul></div>').join('')}
<p style="font-size:8.4pt;color:#5b6485">The detailed chapter-wise plan is shared during counselling and may be adjusted to each student's level.</p>

<h2>How your child learns: the cycle repeated for every chapter</h2>
<div class="steps">${data.defaults.learningCycle.map((s, i) => '<div><b>0' + (i + 1) + ' ' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></div>').join('')}</div>

<h2>How we mentor</h2>
<div class="steps">${data.defaults.mentoring.map((s, i) => '<div><b>0' + (i + 1) + ' ' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></div>').join('')}</div>

<h2>Highlights and who it is for</h2>
<div class="cols"><ul>${c.highlights.map((t) => '<li>' + esc(t) + '</li>').join('')}</ul><ul>${c.forYou.map((t) => '<li>' + esc(t) + '</li>').join('')}</ul></div>

<h2>NaviZen Quest</h2>
<p style="margin:0">Our scholarship-cum-admission test for students currently studying in Class 4 to 11, with merit scholarships for the top performers. First test: Sunday, 27 December 2026.</p>

<footer><b>NaviZen Prime</b> · ${esc(data.centre)}<br>${data.phone} · ${data.email} · www.navizenprime.com</footer>
</body></html>`;
}

(async () => {
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  for (const c of data.courses) {
    const tmp = path.join(out, '.tmp-' + c.slug + '.html');
    fs.writeFileSync(tmp, html(c));
    const page = await browser.newPage();
    await page.goto(pathToFileURL(tmp).href);
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: path.join(out, pdfName(c)), format: 'A4', printBackground: true, margin: { top: '14mm', bottom: '16mm', left: '13mm', right: '13mm' } });
    await page.close();
    fs.unlinkSync(tmp);
    console.log('pdf', pdfName(c));
  }
  await browser.close();
})();
