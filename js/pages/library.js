/* Library filter — used by study-material.html and previous-year-papers.html.
   Markup: <div data-library> with [data-filter-search], selects [data-filter="exam|subject|year"],
   items [data-item data-exam=".." data-subject=".." data-year=".."], [data-count-label], [data-empty]. */
(function () {
  'use strict';
  document.querySelectorAll('[data-library]').forEach(function (lib) {
    var search = lib.querySelector('[data-filter-search]');
    var selects = Array.prototype.slice.call(lib.querySelectorAll('[data-filter]'));
    var items = Array.prototype.slice.call(lib.querySelectorAll('[data-item]'));
    var label = lib.querySelector('[data-count-label]');
    var empty = lib.querySelector('[data-empty]');

    function apply() {
      var q = search ? search.value.trim().toLowerCase() : '';
      var shown = 0;
      items.forEach(function (item) {
        var ok = item.textContent.toLowerCase().indexOf(q) !== -1 && selects.every(function (s) {
          return !s.value || item.getAttribute('data-' + s.getAttribute('data-filter')) === s.value;
        });
        item.hidden = !ok;
        if (ok) shown++;
      });
      if (label) label.textContent = shown + ' of ' + items.length + ' shown';
      if (empty) empty.style.display = shown ? 'none' : 'block';
    }
    if (search) search.addEventListener('input', apply);
    selects.forEach(function (s) { s.addEventListener('change', apply); });
    apply();
  });
})();
