// Course tabs: open the tab named in the URL (#school-master, #grand-master ...) and keep the URL in step when a tab is chosen.
(function () {
  'use strict';
  var tabs = document.querySelectorAll('.ct-nav [data-bs-toggle="tab"]');
  if (!tabs.length || !window.bootstrap) return;
  function fromHash() {
    var id = (location.hash || '').replace('#', '');
    if (!id) return;
    var btn = document.querySelector('.ct-nav [data-bs-target="#ct-' + id + '"]');
    if (btn) { bootstrap.Tab.getOrCreateInstance(btn).show(); }
  }
  tabs.forEach(function (btn) {
    btn.addEventListener('shown.bs.tab', function () {
      var id = btn.getAttribute('data-bs-target').replace('#ct-', '');
      if (history.replaceState) { history.replaceState(null, '', '#' + id); }
    });
  });
  fromHash();
  window.addEventListener('hashchange', fromHash);
})();
