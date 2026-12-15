// Shared header (top bar + menu), footer and floating buttons for every page.
// Edit the menu or footer HERE, once. No build step is needed.
//
// Each page contains:   <div id="site-header"></div> <script src="js/layout.js"></script>   near the top of <body>
//                  and: <div id="site-footer"></div>                                          at the end of <body>
// Pages inside a subfolder (navizenquest/) use "../js/layout.js"; links are fixed automatically.
(function () {
  'use strict';

  var script = document.currentScript;
  var src = (script && script.getAttribute('src')) || 'js/layout.js';
  var prefix = src.replace(/js\/layout\.js.*$/, '');          // '' for root pages, '../' for navizenquest/
  var page = location.pathname.split('/').pop() || 'index.html';
  var inSubfolder = prefix !== '';

  var ICON_PHONE = '<svg class="ic" viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>';
  var ICON_MAIL = '<svg class="ic" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';

  // ---- Courses (names and page names come from the brochure) --------------------------------
  var GROUPS = [
    { title: 'Junior (Class 5-7)', courses: [
      ['ZenSpark Class 5', 'course-zenspark-class-5.html'],
      ['ZenRise Class 6', 'course-zenrise-class-6.html'],
      ['ZenLeap Class 7', 'course-zenleap-class-7.html']
    ] },
    { title: 'Foundation | Olympiads (Class 8-10)', courses: [
      ['ZenLeap Class 8', 'course-zenleap-class-8.html'],
      ['ZenEdge Classes 9–10', 'course-zenedge-classes-9-10.html']
    ] },
    { title: 'Class 11-12', courses: [
      ['ZenPro JEE Classes 11–12', 'course-zenpro-jee-classes-11-12.html'],
      ['ZenPro NEET Classes 11–12', 'course-zenpro-neet-classes-11-12.html']
    ] },
    { title: '12th Pass', courses: [
      ['ZenApex 12th pass', 'course-zenapex-12th-pass.html']
    ] }
  ];

  function courseMenu() {
    var html = '<li><a class="dropdown-item" href="courses.html">All Courses</a></li>';
    GROUPS.forEach(function (group) {
      html += '<li class="dropdown-submenu"><a class="dropdown-item sub-toggle" href="' + group.courses[0][1] + '">' + group.title + '</a><ul class="dropdown-menu submenu">';
      group.courses.forEach(function (c) { html += '<li><a class="dropdown-item" href="' + c[1] + '">' + c[0] + '</a></li>'; });
      html += '</ul></li>';
    });
    return html;
  }

  function footerCourses() {
    var html = '';
    GROUPS.forEach(function (group) {
      group.courses.forEach(function (c) { html += '<li><a href="' + c[1] + '">' + c[0] + '</a></li>'; });
    });
    return html + '<li><a href="index.html#modes">Learning Modes</a></li>';
  }

  // ---- Header -------------------------------------------------------------------------------
  var HEADER =
    '<a class="visually-hidden-focusable skip-link btn btn-primary" href="#main">Skip to main content</a>' +
    '<div class="topbar"><div class="container d-flex flex-wrap justify-content-center justify-content-md-between align-items-center gap-2 py-2">' +
      '<div class="d-flex flex-wrap gap-4">' +
        '<a href="tel:+917377737790">' + ICON_PHONE + '+91 73777 37790</a>' +
        '<a class="d-none d-md-inline" href="mailto:query@navizenprime.com">' + ICON_MAIL + 'query@navizenprime.com</a>' +
      '</div>' +
      '<span class="d-none d-md-inline"><span class="pulse" aria-hidden="true"></span>&nbsp; Admissions open for 2027–28 &nbsp;·&nbsp; NaviZen Quest admission test: Sunday, 17 January 2027</span>' +
    '</div></div>' +
    '<header class="site-header sticky-top"><nav class="navbar navbar-expand-xl" aria-label="Main navigation"><div class="container">' +
      '<a class="navbar-brand" href="index.html" aria-label="NaviZen Prime home"><img class="brand-logo" alt="NaviZen Prime – a Horizon Group Company" src="images/logo.svg" width="220" height="70" decoding="async"></a>' +
      '<div class="offcanvas offcanvas-end" tabindex="-1" id="mainMenu" aria-labelledby="mainMenuLabel">' +
        '<div class="offcanvas-header"><span class="visually-hidden" id="mainMenuLabel">Menu</span><img class="brand-logo" alt="NaviZen Prime" src="images/logo.svg" width="220" height="70" decoding="async"><button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close menu"></button></div>' +
        '<div class="offcanvas-body"><ul class="navbar-nav main mx-auto">' +
          '<li class="nav-item dropdown"><a class="nav-link dropdown-toggle" href="courses.html" role="button" data-bs-toggle="dropdown" aria-expanded="false">Courses</a><ul class="dropdown-menu">' + courseMenu() + '</ul></li>' +
          '<li class="nav-item dropdown"><a class="nav-link dropdown-toggle" href="index.html#modes" role="button" data-bs-toggle="dropdown" aria-expanded="false">Learning Modes</a><ul class="dropdown-menu">' +
            '<li><a class="dropdown-item" href="index.html#modes">Offline</a></li><li><a class="dropdown-item" href="index.html#modes">Live Online</a></li><li><a class="dropdown-item" href="index.html#modes">Hybrid</a></li></ul></li>' +
          '<li class="nav-item"><a class="nav-link" href="index.html#about">Why Choose Us</a></li>' +
         // '<li class="nav-item dropdown"><a class="nav-link dropdown-toggle" href="resources.html" role="button" data-bs-toggle="dropdown" aria-expanded="false">Resources</a><ul class="dropdown-menu">' +
//            '<li><a class="dropdown-item" href="study-material.html">Sample Papers</a></li>' +
//            '<li><a class="dropdown-item" href="previous-year-papers.html">Previous Year Question Papers</a></li>' +
//            '<li><a class="dropdown-item" href="syllabus.html">Syllabus &amp; Exam Pattern</a></li>' +
//            '<li><a class="dropdown-item" href="resources.html">All Resources</a></li></ul></li>' +
          '<li class="nav-item"><a class="nav-link" href="scholarship.html">Admission Test</a></li>' +
          '<li class="nav-item dropdown"><a class="nav-link dropdown-toggle" href="about.html" role="button" data-bs-toggle="dropdown" aria-expanded="false">More</a><ul class="dropdown-menu dropdown-menu-end">' +
            '<li><a class="dropdown-item" href="about.html">About Us</a></li><li><a class="dropdown-item" href="contact.html">Contact Us</a></li><li><a class="dropdown-item" href="study-material.html">Study Material</a></li><li><a class="dropdown-item" href="previous-year-papers.html">Previous Year Question Papers</a></ul></li>' +
        '</ul><a href="contact.html#enquire" class="btn btn-accent menu-cta d-md-none">Book Free Counselling</a></div>' +
      '</div>' +
      '<div class="d-flex align-items-center gap-2 ms-auto ms-xl-0"><a href="contact.html#enquire" class="btn btn-accent d-none d-md-inline-flex">Book Free Counselling</a>' +
        '<button class="navbar-toggler burger d-xl-none" type="button" data-bs-toggle="offcanvas" data-bs-target="#mainMenu" aria-controls="mainMenu" aria-label="Open menu"><svg class="ic u-stroke-2" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg></button></div>' +
    '</div></nav></header>';

  // ---- Footer -------------------------------------------------------------------------------
  var SOCIAL = [
    ['YouTube', 'https://www.youtube.com/', 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z'],
    ['Instagram', 'https://www.instagram.com/', 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077'],
    ['Facebook', 'https://www.facebook.com/', 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z'],
    ['LinkedIn', 'https://www.linkedin.com/', 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z'],
    ['X', 'https://x.com/', 'M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z']
  ];

  function footer() {
    var social = SOCIAL.map(function (s) {
      return '<a href="' + s[1] + '" target="_blank" rel="noopener noreferrer" aria-label="' + s[0] + '"><svg class="ic fill" viewBox="0 0 24 24" aria-hidden="true"><path d="' + s[2] + '"/></svg></a>';
    }).join('');
    return '<footer class="site-footer"><div class="container"><div class="row g-4 g-lg-5">' +
      '<div class="col-lg-3"><a href="index.html" class="footer-logo" aria-label="NaviZen Prime home"><img alt="NaviZen Prime" src="images/logo.svg" decoding="async" loading="lazy" width="220" height="70"></a><div class="social mt-4">' + social + '</div></div>' +
      '<div class="col-6 col-lg-3"><h2 class="footer-title">Courses</h2><ul class="footer-links">' + footerCourses() + '</ul></div>' +
      '<div class="col-6 col-lg-3"><h2 class="footer-title">Quick Links</h2><ul class="footer-links">' +
        '<li><a href="about.html">About Us</a></li><li><a href="scholarship.html">NaviZen Quest</a></li><li><a href="study-material.html">Sample Papers</a></li>' +
        '<li><a href="previous-year-papers.html">Previous Year Question Papers</a></li><li><a href="syllabus.html">Syllabus &amp; Exam Pattern</a></li><li><a href="resources.html">Resources</a></li>' +
        '<li><a href="index.html#faq">FAQs</a></li><li><a href="contact.html">Contact Us</a></li></ul></div>' +
      '<div class="col-lg-3"><h2 class="footer-title">Stay Connected</h2><a href="contact.html#enquire" class="btn btn-accent btn-sm">Book Free Counselling</a>' +
        '<a href="tel:+917377737790" class="footer-phone">+91 73777 37790</a><small>Mon–Sun, 9 AM – 7 PM</small>' +
        '<div class="mt-3"><a href="mailto:query@navizenprime.com">query@navizenprime.com</a></div>' +
        '</div>' +
      '</div><div class="footer-bottom"><span>© 2026 NaviZen Prime. All rights reserved.</span><span><a href="#">Privacy Policy</a> &nbsp;·&nbsp; <a href="#">Terms &amp; Conditions</a></span></div></div></footer>' +
      '<div class="float-call">' +
        '<a class="float-whatsapp" href="https://wa.me/917377737790" aria-label="Chat on WhatsApp"><svg class="ic fill" viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 .9-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.4-.4.4c-.1.2-.3.3-.1.6.2.3.7 1.2 1.5 1.9 1 .9 1.9 1.2 2.2 1.3.3.1.4.1.6-.1l.8-1c.2-.2.3-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.8-.1 1.3z"/></svg></a>' +
        '<a class="float-phone" href="tel:+917377737790" aria-label="Call us"><svg class="ic fill" viewBox="0 0 24 24"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.6 3.6a1 1 0 0 1-.25 1z"/></svg></a>' +
      '</div>';
  }

  // ---- Helpers ------------------------------------------------------------------------------
  // Links above are written for the root folder. Fix them for subfolders and for pages that have their own enquiry form.
  function fixLinks(root) {
    var hasForm = !!document.getElementById('enquire');
    Array.prototype.forEach.call(root.querySelectorAll('[href],[src]'), function (el) {
      ['href', 'src'].forEach(function (attr) {
        var url = el.getAttribute(attr);
        if (url === null || /^(https?:|mailto:|tel:|data:|\/|#)/.test(url)) return;
        if (hasForm && url === 'contact.html#enquire') url = '#enquire';
        else if (url.indexOf(page + '#') === 0 && !inSubfolder) url = url.slice(page.length);
        else if (url.charAt(0) !== '#') url = prefix + url;
        el.setAttribute(attr, url);
      });
    });
  }

  // Underline the menu item of the current page
  function markActive(root) {
    if (inSubfolder) return;
    var items = Array.prototype.slice.call(root.querySelectorAll('.navbar-nav.main > .nav-item'));
    var pageOf = function (href) { return (href || '').split('#')[0]; };
    var own = items.filter(function (li) {
      var a = li.querySelector(':scope > .nav-link'); var h = a && a.getAttribute('href');
      return h && h.indexOf('#') === -1 && pageOf(h) === page;
    });
    var chosen = own.length ? own : items.filter(function (li) {
      return Array.prototype.some.call(li.querySelectorAll('.dropdown-item'), function (a) {
        var h = a.getAttribute('href'); return h.indexOf('#') === -1 && pageOf(h) === page;
      });
    }).slice(0, 1);
    chosen.forEach(function (li) {
      var a = li.querySelector(':scope > .nav-link');
      a.classList.add('active'); a.setAttribute('aria-current', 'page');
    });
  }

  function render(id, html, after) {
    var host = document.getElementById(id);
    if (!host) return;
    var tpl = document.createElement('template');
    tpl.innerHTML = html;
    after(tpl.content);                         // fix links before the markup is attached
    host.replaceWith(tpl.content);
  }

  function mountHeader() { render('site-header', HEADER, function (c) { fixLinks(c); markActive(c); }); }
  function mountFooter() { render('site-footer', footer(), fixLinks); }

  mountHeader();                                // runs straight away, so the menu never flashes in late
  if (document.getElementById('site-footer')) mountFooter();
  else document.addEventListener('DOMContentLoaded', mountFooter);
})();
