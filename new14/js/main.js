// Shared page behaviour: menu, hero banner, scroll reveal, counters, library filter, tabs.
(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const isHome = document.body.classList.contains('home');

  // Hero banner: build the dots from the slides and pause when the tab is hidden
  function initHeroBanner() {
    const banner = document.getElementById('heroCarousel');
    if (!banner) return;

    const slides = $$('.carousel-item', banner);
    const footer = $('.banner-foot', banner);
    if (slides.length < 2) {
      if (footer) footer.style.display = 'none';
      return;
    }

    const dots = $('.carousel-indicators', banner);
    if (dots && !dots.children.length) {
      slides.forEach((slide, index) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('data-bs-target', '#heroCarousel');
        dot.setAttribute('data-bs-slide-to', index);
        dot.setAttribute('aria-label', 'Banner ' + (index + 1));
        if (index === 0) {
          dot.className = 'active';
          dot.setAttribute('aria-current', 'true');
        }
        dots.appendChild(dot);
      });
    }

    const interval = parseInt(banner.getAttribute('data-bs-interval'), 10) || 7000;
    banner.style.setProperty('--bn-interval', interval + 'ms');

    document.addEventListener('visibilitychange', () => {
      const carousel = bootstrap.Carousel.getOrCreateInstance(banner);
      document.hidden ? carousel.pause() : carousel.cycle();
    });
  }

  // Menu: on phones the submenus open with a tap, and hash links close the drawer before scrolling
  function initMenu() {
    const drawer = document.getElementById('mainMenu');
    if (!drawer) return;
    const isMobile = () => window.matchMedia('(max-width: 1199.98px)').matches;

    $$('.sub-toggle', drawer).forEach((toggle) => {
      toggle.addEventListener('click', (event) => {
        if (!isMobile()) return;                 // on desktop the submenu opens on hover
        event.preventDefault();
        event.stopPropagation();
        toggle.parentElement.classList.toggle('show');
      });
    });

    $$('a[href]', drawer).forEach((link) => {
      link.addEventListener('click', (event) => {
        if (!isMobile() || link.matches('.dropdown-toggle, .sub-toggle')) return;
        const href = link.getAttribute('href');
        const offcanvas = bootstrap.Offcanvas.getOrCreateInstance(drawer);

        if (href.charAt(0) === '#' && href.length > 1) {
          event.preventDefault();
          drawer.addEventListener('hidden.bs.offcanvas', () => {
            const target = $(href);
            if (target) target.scrollIntoView({ behavior: 'smooth' });
          }, { once: true });
        }
        offcanvas.hide();
      });
    });
  }

  // Fade elements in as they scroll into view
  function initReveal() {
    if (!('IntersectionObserver' in window)) return;

    const selectors = isHome
      ? '.sec-head,.program,.course-card,.resource,.split,.mode-card,.step,.pillar-panel,.accordion-item,.cta-box,.trust .item,.stats .col-6'
      : '.sec-head,.card,.fact-tile,.step,.mission-box,.accordion-item,.cta-box,.stats .col-6,.toolbar,.table-wrap,.note-box,.file-row,.centre-card,.program-block';

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    $$(selectors).forEach((el) => {
      // Never hide the page hero, forms or the thank-you card
      if (!isHome && el.closest('.form-card, .page-hero-sec, .ty-card, [hidden]')) return;
      const position = Array.prototype.indexOf.call(el.parentNode.children, el) % 4;
      el.style.animationDelay = position * 90 + 'ms';
      el.classList.add('reveal');
      observer.observe(el);
    });
  }

  // Count-up numbers: <b data-count="50000" data-suffix="+">
  function initCounters() {
    const counters = $$('[data-count]');
    if (!counters.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);

        const el = entry.target;
        const end = Number(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const duration = 1400;
        let start = null;

        const step = (now) => {
          start = start || now;
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.innerHTML = Math.round(end * eased).toLocaleString('en-IN') + '<i>' + suffix + '</i>';
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.4 });

    counters.forEach((el) => observer.observe(el));
  }

  // Search and dropdown filter for the paper and material lists: [data-library]
  function initLibraryFilter() {
    $$('[data-library]').forEach((library) => {
      const items = $$('[data-item]', library);
      const search = $('[data-filter-search]', library);
      const selects = $$('[data-filter]', library);
      const label = $('[data-count-label]', library);
      const empty = $('[data-empty]', library);

      function apply() {
        const term = ((search && search.value) || '').trim().toLowerCase();
        let shown = 0;

        items.forEach((item) => {
          const matchesSelects = selects.every((select) => {
            return !select.value || item.getAttribute('data-' + select.getAttribute('data-filter')) === select.value;
          });
          const matchesText = !term || item.textContent.toLowerCase().includes(term);
          const visible = matchesSelects && matchesText;
          item.hidden = !visible;
          if (visible) shown++;
        });

        if (label) label.textContent = shown + ' of ' + items.length + ' shown';
        if (empty) empty.style.display = shown ? 'none' : 'block';
      }

      if (search) search.addEventListener('input', apply);
      selects.forEach((select) => select.addEventListener('change', apply));
      apply();
    });
  }

  // Open the tab named in the URL (#neet, #syl-jee ...)
  function initHashTabs() {
    if (!location.hash || !window.bootstrap) return;
    const id = location.hash.slice(1);
    const trigger =
      $('[data-bs-target="#' + id + '"]') ||
      $('[data-bs-target="#p-' + id + '"]') ||
      $('[data-bs-target="#syl-' + id + '"]');
    if (trigger) bootstrap.Tab.getOrCreateInstance(trigger).show();
  }

  initHeroBanner();
  initMenu();
  initReveal();
  initCounters();
  initLibraryFilter();
  initHashTabs();
})();
