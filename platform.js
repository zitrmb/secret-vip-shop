// BENUTZT-WENN: eine Seite bietet etwas getrennt für Mac und Windows an (Download; zweiter Fall: jede weitere Seite mit
// [data-platform-switch] und [data-platform-panel="mac"|"windows"]). Steht ohne defer im <head>: das Gerät ist vor dem
// ersten Bild bekannt, style.css zeigt nur dessen Bereich, nichts blitzt auf. Ohne Skript bleiben beide Bereiche sichtbar.
(function () {
  'use strict';
  var doc = document.documentElement;
  var data = navigator.userAgentData, name = (data && data.platform) || navigator.platform || navigator.userAgent || '';
  doc.dataset.platform = /^win|windows/i.test(name) ? 'windows' : 'mac';

  document.addEventListener('DOMContentLoaded', function () {
    var groups = Array.prototype.slice.call(document.querySelectorAll('[data-platform-switch]'));
    function options(group) { return Array.prototype.slice.call(group.querySelectorAll('[role="radio"]')); }
    function choose(value) {
      doc.dataset.platform = value;
      groups.forEach(function (group) {
        options(group).forEach(function (option) {
          var on = option.value === value;
          option.setAttribute('aria-checked', on ? 'true' : 'false');
          option.tabIndex = on ? 0 : -1;
        });
      });
    }
    groups.forEach(function (group) {
      options(group).forEach(function (option) { option.addEventListener('click', function () { choose(option.value); }); });
      group.addEventListener('keydown', function (e) {
        var step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!step) return;
        var all = options(group), next = all[(all.indexOf(document.activeElement) + step + all.length) % all.length];
        e.preventDefault(); choose(next.value); next.focus();
      });
    });
    choose(doc.dataset.platform);
  });
})();
