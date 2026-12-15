// Builds the 8 course pages from data/courses.json.
//   Edit data/courses.json (topics, hours, tests, parent meetings ...), then run:   node scripts/build-courses.js
// Then run `node scripts/build-pdfs.js` to refresh the downloadable PDFs.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data', 'courses.json'), 'utf8'));
const SITE = 'https://www.navizenprime.com';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const dash = (s) => String(s).replace(/(\d)-(\d)/g, '$1–$2');           // Classes 9-10 -> Classes 9–10 for display
const title = (c) => dash(c.name + ' ' + c.classLabel);
const pdfName = (c) => 'NaviZen-Prime-' + c.slug + '-course-details.pdf';
module.exports = { data, title, pdfName, dash };

const DL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>';

function tbc(value, fallback) {
  return value ? esc(value) : '<span class="tbc">' + (fallback || 'Shared at counselling') + '</span>';
}

function detailItem(label, bodyHtml, note, wide) {
  return '<div class="det-item' + (wide ? ' wide' : '') + '"><small>' + label + '</small>' + bodyHtml + (note ? '<span>' + note + '</span>' : '') + '</div>';
}

function page(c) {
  const band = data.bands[c.band];
  const d = c.details;
  const T = title(c);
  const url = SITE + '/' + c.file;
  const pdf = 'downloads/' + pdfName(c);
  const bandName = dash(band.short);
  const modes = data.defaults.batches;
  const sentence = (s) => s;

  const topics = d.subjects.map((s, i) =>
    '<div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button' + (i ? ' collapsed' : '') + '" type="button" data-bs-toggle="collapse" data-bs-target="#tp' + i + '" aria-expanded="' + (i ? 'false' : 'true') + '">' + esc(s[0]) + '</button></h3>' +
    '<div id="tp' + i + '" class="accordion-collapse collapse' + (i ? '' : ' show') + '" data-bs-parent="#topicAcc"><div class="accordion-body"><ul class="topic-list tick-list">' + s[1].map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul></div></div></div>'
  ).join('');

  const hoursText = d.totalHours ? esc(d.totalHours) : null;
  const items = [
    detailItem('Programme', '<b>' + esc(T) + '</b>', esc(bandName) + ' · Academic session ' + data.session.replace('-', '–')),
    detailItem('Course duration', '<b>' + esc(dash(d.duration)) + '</b>'),
    detailItem('Total teaching hours', hoursText ? '<b>' + hoursText + '</b>' : tbc(null)),
    detailItem('Classes per week', d.weeklyClasses ? '<b>' + esc(d.weeklyClasses) + '</b>' : tbc(null), d.classDuration ? 'Each class: ' + esc(d.classDuration) : ''),
    detailItem('Subjects', '<b>' + d.subjects.map((s) => esc(s[0])).join(' · ') + '</b>', 'Full topic list below'),
    detailItem('Tests', d.tests ? '<b>' + esc(d.tests) + '</b>' : tbc(null), 'Regular tests, each followed by detailed analysis of where to improve'),
    detailItem('Practice papers', d.practicePapers ? '<b>' + esc(d.practicePapers) + '</b>' : tbc(null), 'Structured practice for every chapter'),
    detailItem('Parent meetings and reports', d.parentMeetings ? '<b>' + esc(d.parentMeetings) + '</b>' : tbc(null), 'Data-driven progress reports are shared with parents'),
    detailItem('Doubt resolution and remedial', '<b>Every doubt cleared</b>', 'Targeted remedial support where a student needs it'),
    detailItem('Batches',
      '<div class="det-batches"><div><em>Offline</em><p>' + esc(modes.offline) + '</p></div><div><em>Live online</em><p>' + esc(modes.online) + '</p></div></div>',
      'Recorded sessions let online students revise at their own pace', true)
  ].join('');

  const cycle = data.defaults.learningCycle.map((s, i) =>
    '<div class="phase"><span class="dot">' + (i + 1) + '</span><div class="phase-body"><small>Step ' + (i + 1) + '</small><h4>' + esc(s[0]) + '</h4><p>' + esc(s[1]) + '</p></div></div>').join('');
  const mentor = data.defaults.mentoring.map((s, i) =>
    '<div class="phase"><span class="dot">' + (i + 1) + '</span><div class="phase-body"><small>Step ' + (i + 1) + '</small><h4>' + esc(s[0]) + '</h4><p>' + esc(s[1]) + '</p></div></div>').join('');

  const nextLine = c.next ? '<li>Next step on the pathway: <b>' + esc(dash(c.next)) + '</b></li>' : '';
  const desc = c.metaDesc;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Course', '@id': url + '#page', url, name: T, description: desc, inLanguage: 'en-IN',
        isPartOf: { '@id': SITE + '/#website' },
        provider: { '@type': 'EducationalOrganization', name: 'NaviZen Prime', url: SITE + '/' } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: 'Courses', item: SITE + '/courses.html' },
        { '@type': 'ListItem', position: 3, name: T, item: url } ] }
    ]
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(T)} | NaviZen Prime</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="NaviZen Prime">
<meta property="og:locale" content="en_IN">
<meta property="og:title" content="${esc(T)} | NaviZen Prime">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/images/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="700">
<meta property="og:image:alt" content="NaviZen Prime banner">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(T)} | NaviZen Prime">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${SITE}/images/og-image.png">
<meta name="theme-color" content="#243f95">
<link rel="icon" href="images/logo.svg" type="image/svg+xml">
<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>
<link rel="preload" href="fonts/sora-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="vendor/bootstrap.min.css">
<link rel="stylesheet" href="css/common.css">
<link rel="stylesheet" href="css/layout.css">
<link rel="stylesheet" href="css/inner.css">
</head>
<body class="has-sticky">
<div id="site-header"></div>
<script src="js/layout.js"></script>

<main id="main">
  <section class="page-hero-sec cd-hero">
    <div class="container">
      <div class="page-hero">
        <div class="row g-4 g-xl-5 align-items-center">
          <div class="col-lg-7">
            <nav aria-label="breadcrumb"><ol class="breadcrumb"><li class="breadcrumb-item"><a href="index.html">Home</a></li><li class="breadcrumb-item"><a href="courses.html">Courses</a></li><li class="breadcrumb-item active" aria-current="page">${esc(T)}</li></ol></nav>
            <span class="sch-badge"><span class="pulse"></span> Admissions open for 2027–28</span>
            <h1>${esc(c.name)} <em>${esc(dash(c.classLabel))}</em></h1>
            <p class="hero-text">${esc(c.intro)}</p>
            <div class="cd-chips"><span>🎓 ${esc(dash(c.classLabel))}</span><span>🧭 ${esc(band.tagline)}</span><span>🏫 Offline · 💻 Live online</span><span>👨‍🏫 15+ yrs avg mentor experience</span></div>
            <div class="hero-btns"><a href="#enrol" class="btn btn-accent">Enquire for this course →</a><a href="${pdf}" class="btn btn-outline-light btn-dl" download>${DL_ICON} Download course details</a></div>
          </div>
          <div class="col-lg-5">
            <aside class="enrol-card" id="enrol" aria-label="Enquire about this course">
              <span class="ribbon">Admissions open</span>
              <ul class="enrol-list">
                <li><span>Course</span><b>${esc(T)}</b></li>
                <li><span>Academic session</span><b>${data.session.replace('-', '–')}</b></li>
                <li><span>Batches</span><b>Offline: weekday and weekend · Online: weekday late evening</b></li>
                <li><span>Admission test</span><b>NaviZen Quest · 27 Dec 2026</b></li>
              </ul>
              <a href="contact.html#enquire" class="btn btn-accent w-100">Enquire now →</a>
              <a href="tel:+917377737790" class="enrol-call">or call <b>+91 73777 37790</b></a>
            </aside>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="cd-glance">
    <div class="container"><div class="row g-3">
      <div class="col-6 col-lg-3"><div class="glance"><span>🧑‍🏫</span><b>15+</b><small>Years average mentor experience</small></div></div>
      <div class="col-6 col-lg-3"><div class="glance"><span>🎓</span><b>${esc(dash(c.classLabel).replace('Classes ', '').replace('Class ', ''))}</b><small>${esc(dash(c.classLabel))}</small></div></div>
      <div class="col-6 col-lg-3"><div class="glance"><span>🏫</span><b>2</b><small>Ways to learn: offline and live online</small></div></div>
      <div class="col-6 col-lg-3"><div class="glance"><span>🔁</span><b>6-step</b><small>Learning cycle for every chapter</small></div></div>
    </div></div>
  </section>

  <section class="section cd-details-sec" id="details">
    <div class="container">
      <div class="sec-head"><span class="eyebrow">Course details</span><h2>What parents want to know about <span>${esc(T)}</span></h2><p>Topics, duration, batches, tests, practice and how we keep you informed, in one place.</p></div>
      <div class="det-grid">${items}</div>

      <div class="row g-4 mt-1">
        <div class="col-lg-8">
          <h3 class="h5 mb-3">Topics covered</h3>
          <div class="accordion np-accordion" id="topicAcc">${topics}</div>
          <p class="small text-muted mt-3 mb-0">The detailed chapter-wise plan is shared during counselling and may be adjusted to each student's level.</p>
        </div>
        <div class="col-lg-4">
          <div class="cd-aside">
            <h4>This course is for you if…</h4>
            <ul class="check-list">${c.forYou.map((t) => '<li>' + esc(t) + '</li>').join('')}</ul>
            <ul class="tick-list mt-3 mb-0">${c.highlights.map((t) => '<li>' + esc(t) + '</li>').join('')}${nextLine}</ul>
          </div>
        </div>
      </div>

      <div class="dl-banner">
        <div><h3>Get the complete course details</h3><p>Download a PDF of the ${esc(T)} plan to read at home or share with family.</p></div>
        <a href="${pdf}" class="btn btn-accent btn-dl" download>${DL_ICON} Download course details (PDF)</a>
      </div>
    </div>
  </section>

  <section class="section cd-explorer-sec pt-0" id="explore">
    <div class="container">
      <div class="sec-head"><span class="eyebrow">Explore the course</span><h2>How <span>${esc(T)}</span> works</h2><p>Tap a section to see how your child is taught, tracked and supported.</p></div>
      <div class="cd-explorer">
        <div class="cd-rail" role="tablist" aria-label="Course sections">
          <button class="cd-tab active" id="cd-t1" data-bs-toggle="pill" data-bs-target="#cd-overview" type="button" role="tab" aria-controls="cd-overview" aria-selected="true"><i>01</i><span><b>Overview</b><small>What you get</small></span></button>
          <button class="cd-tab" id="cd-t2" data-bs-toggle="pill" data-bs-target="#cd-cycle" type="button" role="tab" aria-controls="cd-cycle" aria-selected="false"><i>02</i><span><b>How we teach</b><small>The learning cycle</small></span></button>
          <button class="cd-tab" id="cd-t3" data-bs-toggle="pill" data-bs-target="#cd-mentor" type="button" role="tab" aria-controls="cd-mentor" aria-selected="false"><i>03</i><span><b>How we mentor</b><small>A plan for every student</small></span></button>
          <button class="cd-tab" id="cd-t4" data-bs-toggle="pill" data-bs-target="#cd-modes" type="button" role="tab" aria-controls="cd-modes" aria-selected="false"><i>04</i><span><b>Modes &amp; Quest</b><small>Learn your way</small></span></button>
        </div>
        <div class="tab-content cd-panels">
          <div class="tab-pane fade show active" id="cd-overview" role="tabpanel" aria-labelledby="cd-t1" tabindex="0">
            <div class="cd-panel"><span class="cd-kicker">01 · Overview</span><h3>${esc(band.tagline)}</h3><p>${esc(c.intro)}</p>
              <ul class="tick-list">${c.highlights.map((t) => '<li>' + esc(t) + '</li>').join('')}<li>Progress reports shared with parents</li></ul></div>
          </div>
          <div class="tab-pane fade" id="cd-cycle" role="tabpanel" aria-labelledby="cd-t2" tabindex="0">
            <div class="cd-panel"><span class="cd-kicker">02 · How we teach</span><h3>From understanding to application</h3><p>Our teaching and mentoring work as one system. This cycle repeats for every chapter.</p><div class="phase-line">${cycle}</div></div>
          </div>
          <div class="tab-pane fade" id="cd-mentor" role="tabpanel" aria-labelledby="cd-t3" tabindex="0">
            <div class="cd-panel"><span class="cd-kicker">03 · How we mentor</span><h3>A mentor who knows your child</h3><p>A progress tracker, and support that begins before a difficulty grows.</p><div class="phase-line">${mentor}</div></div>
          </div>
          <div class="tab-pane fade" id="cd-modes" role="tabpanel" aria-labelledby="cd-t4" tabindex="0">
            <div class="cd-panel"><span class="cd-kicker">04 · Modes &amp; Quest</span><h3>Learn the way that suits you</h3>
              <div class="row g-3 mt-1">
                <div class="col-md-6"><div class="fee-card"><small>Offline</small><span>Classroom learning at our centre on Dwarka Expressway, Sector 102, Gurugram. ${esc(modes.offline)}.</span><a href="contact.html#enquire" class="btn btn-outline-primary btn-sm">Enquire</a></div></div>
                <div class="col-md-6"><div class="fee-card"><small>Live online</small><span>Two-way live classes with the same mentors, from home. ${esc(modes.online)}. Recorded sessions let students revise at their own pace.</span><a href="contact.html#enquire" class="btn btn-outline-primary btn-sm">Enquire</a></div></div>
              </div>
              <div class="slab-mini"><div><b>Merit</b><small>scholarships for top performers</small></div><div><b>27 Dec</b><small>NaviZen Quest · first test</small></div><a href="scholarship.html" class="btn btn-accent btn-sm">Register for NaviZen Quest →</a></div>
              <p class="small text-muted mb-0 mt-3">NaviZen Quest is our scholarship-cum-admission test for students currently in Class 4 to 11. Fee details are shared during counselling.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section pt-0" id="cd-faq">
    <div class="container">
      <div class="sec-head"><span class="eyebrow">Course FAQs</span><h2>Questions about <span>${esc(T)}</span></h2></div>
      <div class="accordion np-accordion" id="cdFaq">
        <div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#cf1" aria-expanded="true">How do I get started?</button></h3><div id="cf1" class="accordion-collapse collapse show" data-bs-parent="#cdFaq"><div class="accordion-body">Book a free counselling session to meet our team, then register for NaviZen Quest, our scholarship-cum-admission test (first test: Sunday, 27 December 2026).</div></div></div>
        <div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#cf2" aria-expanded="false">Which batches and learning modes are available?</button></h3><div id="cf2" class="accordion-collapse collapse" data-bs-parent="#cdFaq"><div class="accordion-body">Offline at our Dwarka Expressway centre in weekday and weekend batches, or live online in a weekday late-evening batch with the same mentors. Recorded sessions are available for revision.</div></div></div>
        <div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#cf3" aria-expanded="false">How will I know my child's progress?</button></h3><div id="cf3" class="accordion-collapse collapse" data-bs-parent="#cdFaq"><div class="accordion-body">Regular tests with detailed analysis show where to improve, and data-driven progress reports are shared with parents.</div></div></div>
        <div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#cf4" aria-expanded="false">How does the scholarship work?</button></h3><div id="cf4" class="accordion-collapse collapse" data-bs-parent="#cdFaq"><div class="accordion-body">Merit scholarships are offered to top performers of <a href="scholarship.html" class="fw-semibold text-royal">NaviZen Quest</a>, our scholarship-cum-admission test for students currently in Class 4 to 11.</div></div></div>
        <div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#cf5" aria-expanded="false">Can I download the complete course details?</button></h3><div id="cf5" class="accordion-collapse collapse" data-bs-parent="#cdFaq"><div class="accordion-body">Yes. Use the <a href="${pdf}" download class="fw-semibold text-royal">Download course details</a> button to get a PDF for ${esc(T)}.</div></div></div>
      </div>
    </div>
  </section>

  <section class="cta"><div class="container"><div class="cta-box"><div><h2>Give your child the right direction.</h2><p>Talk to a counsellor and plan the next step for ${esc(dash(c.classLabel))}.</p></div><a href="contact.html#enquire" class="btn btn-accent">Book Free Counselling →</a></div></div></section>

  <div class="sticky-register"><a href="#enrol" class="btn btn-accent w-100">🎓 Enquire for ${esc(T)}</a></div>
</main>

<div id="site-footer"></div>

<script src="vendor/bootstrap.bundle.min.js"></script>
<script src="js/config.js"></script>
<script src="js/payment.js"></script>
<script src="js/forms.js"></script>
<script src="js/main.js"></script>
</body>
</html>
`;
}

if (require.main === module) {
  data.courses.forEach((c) => {
    fs.writeFileSync(path.join(root, c.file), page(c));
    console.log('built', c.file);
  });
}
