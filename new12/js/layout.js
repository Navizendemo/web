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
        '<a href="tel:+917377737790">' + ICON_PHONE + '+91 7377-7377-90</a>' +
        '<a class="d-none d-md-inline" href="mailto:query@navizenprime.com">' + ICON_MAIL + 'query@navizenprime.com</a>' +
      '</div>' +
      '<span class="d-none d-md-inline"><span class="pulse" aria-hidden="true"></span>&nbsp; Admissions open for 2027–28 &nbsp;·&nbsp; NaviZen Quest admission test: Sunday, 27 December 2026</span>' +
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
  function footer() {
    return '<footer class="site-footer"><div class="container"><div class="row g-4 g-lg-5">' +
      '<div class="col-lg-3"><a href="index.html" class="footer-logo" aria-label="NaviZen Prime home"><img alt="NaviZen Prime" src="images/logo.svg" decoding="async" loading="lazy" width="220" height="70"></a></div>' +
      '<div class="col-6 col-lg-3"><h2 class="footer-title">Courses</h2><ul class="footer-links">' + footerCourses() + '</ul></div>' +
      '<div class="col-6 col-lg-3"><h2 class="footer-title">Quick Links</h2><ul class="footer-links">' +
        '<li><a href="about.html">About Us</a></li><li><a href="scholarship.html">NaviZen Quest</a></li><li><a href="study-material.html">Sample Papers</a></li>' +
        '<li><a href="previous-year-papers.html">Previous Year Question Papers</a></li><li><a href="syllabus.html">Syllabus &amp; Exam Pattern</a></li><li><a href="resources.html">Resources</a></li>' +
        '<li><a href="index.html#faq">FAQs</a></li><li><a href="contact.html">Contact Us</a></li></ul></div>' +
      '<div class="col-lg-3"><h2 class="footer-title">Stay Connected</h2><a href="contact.html#enquire" class="btn btn-accent btn-sm">Book Free Counselling</a>' +
        '<a href="tel:+917377737790" class="footer-phone">+91 7377-7377-90</a><small>Mon–Sun, 9 AM – 7 PM</small>' +
        '<div class="mt-3"><a href="mailto:query@navizenprime.com">query@navizenprime.com</a></div>' +
        '</div>' +
      '</div><div class="footer-bottom"><span>© 2026 NaviZen Prime | HORIZONPRIME LEARNING PRIVATE LIMITED . All rights reserved.</span><span><a href="#">Privacy Policy</a> &nbsp;·&nbsp; <a href="#">Terms &amp; Conditions</a></span></div></div></footer>' +
      '<div class="float-call">' +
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
