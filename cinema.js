// BENUTZT-WENN: eine Seite von plugins.secret.vip Filme, Hell/Dunkel oder Einblendungen zeigt (alle Seiten laden es).
// Poster zuerst; Video erst sichtbar und nach dem Laden der Seite; Handy 720p; reduzierte Bewegung oder Datensparen = nur Poster.
// Sprachliste: Escape und Klick daneben schließen sie (Grundfunktion ohne Skript über <details>).
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var small = matchMedia('(max-width: 720px)');

  // Hell / Dunkel: ohne Wahl ist die Seite dunkel (Standard, auch bei hellem System); die gespeicherte Wahl gilt seitenweit.
  try { var saved = localStorage.getItem('svp-theme'); if (saved === 'light' || saved === 'dark') doc.dataset.theme = saved; } catch (e) {}
  function isDark() { return doc.dataset.theme !== 'light'; }
  // The switch sits in the footer and style.css pins it to the lower left corner; its sun and moon come with the page
  // (site_chrome_shared.py), style.css shows the one that leads to the other look. Here: the click and the spoken name.
  function nameToggle(button) {
    var d = button.dataset;
    button.setAttribute('aria-label', isDark() ? (d.ariaLight || 'Switch to light appearance') : (d.ariaDark || 'Switch to dark appearance'));
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-theme-toggle]'), function (button) {
    button.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      doc.dataset.theme = next;
      try { localStorage.setItem('svp-theme', next); } catch (e) {}
      nameToggle(button);
    });
    nameToggle(button);
  });

  // Scrolled or at the top: one class on <html>. The scroll hint of the title leaves with it, and the soft lower edge
  // of narrow windows arrives (style.css). A dark title that still reaches under the pinned switch sets .on-stage; the home
  // title (.hero) ends in the page ground itself. Read at most once per frame.
  var scrollWaiting = false, stage = document.querySelector('.stage:not(.hero)');
  function markScroll() {
    scrollWaiting = false;
    doc.classList.toggle('is-scrolled', window.scrollY > 24);
    if (stage) doc.classList.toggle('on-stage', stage.getBoundingClientRect().bottom > window.innerHeight - 36);
  }
  window.addEventListener('resize', markScroll);
  window.addEventListener('scroll', function () {
    if (!scrollWaiting) { scrollWaiting = true; requestAnimationFrame(markScroll); }
  }, { passive: true });
  markScroll();

  // Main button of a title (.cta): its light follows the pointer along the glass; style.css eases it.
  Array.prototype.forEach.call(document.querySelectorAll('a.cta'), function (cta) {
    cta.addEventListener('pointermove', function (e) {
      var box = cta.getBoundingClientRect();
      cta.style.setProperty('--glow-x', (100 * (e.clientX - box.left) / box.width).toFixed(1) + '%');
    });
    cta.addEventListener('pointerleave', function () { cta.style.removeProperty('--glow-x'); });
  });

  // Sprachliste (data-lang-switch, natives <details>): Escape schließt und gibt den Fokus an den Knopf zurück,
  // ein Klick daneben oder Fokus außerhalb schließt sie ebenfalls.
  Array.prototype.forEach.call(document.querySelectorAll('details[data-lang-switch]'), function (menu) {
    var summary = menu.querySelector('summary');
    summary.setAttribute('aria-haspopup', 'true');
    function sync() { summary.setAttribute('aria-expanded', menu.open ? 'true' : 'false'); }
    menu.addEventListener('toggle', sync); sync();
    menu.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.open) { menu.open = false; summary.focus(); e.preventDefault(); }
    });
    document.addEventListener('click', function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    menu.addEventListener('focusout', function (e) { if (menu.open && e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false; });
  });

  // Einmalcode (?code=) und Kampagne bleiben beim Wechsel zu Shop- und Produktseiten erhalten.
  var query = new URLSearchParams(location.search);
  var code = query.get('code') || '';
  if (/^[A-Z0-9]{1,32}$/.test(code)) {
    Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (a) {
      var href = a.getAttribute('href');
      if (!/(^|\/)(pricing|plugins\/[a-z0-9-]+)\/$|^(\.\.\/)*(\.\/)?$/.test(href)) return;
      a.setAttribute('href', href + (href.indexOf('?') < 0 ? '?' : '&') + 'code=' + encodeURIComponent(code));
    });
  }

  // Einblendungen beim Scrollen
  var reveal = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce.matches) {
    var shown = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); shown.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(reveal, function (el) { shown.observe(el); });
  } else {
    Array.prototype.forEach.call(reveal, function (el) { el.classList.add('is-in'); });
  }

  // Titel-Film (Startseite, data-hero-film): Standbild sofort (Bild mit fetchpriority high); der kleine Film (80-160 KB) wird
  // angefragt, sobald die Seite gelesen ist (cinema.js läuft mit defer), und blendet erst beim ersten Bild weich ein,
  // nie bei reduzierter Bewegung oder Datensparen; schmal die kleine Fassung; Pause-Knopf mit festem Namen, Zustand nur über aria-pressed, sichtbar nur, solange er läuft.
  var heroVideo = document.querySelector('video[data-hero-film]');
  var heroPause = document.querySelector('[data-hero-pause]');
  if (heroVideo) {
    var heroHeld = false, heroSeen = true;
    var heroSmall = matchMedia('(max-width: 900px)');
    var heroOk = function () { return !reduce.matches && !saveData && !heroHeld && heroSeen; };
    var heroPlay = function () {
      if (!heroOk()) return;
      if (!heroVideo.dataset.ready) {
        Array.prototype.forEach.call(heroVideo.querySelectorAll('source'), function (s) {
          s.src = (heroSmall.matches && s.dataset.srcSmall) || s.dataset.src;
        });
        heroVideo.dataset.ready = '1';
        heroVideo.load();
      }
      var p = heroVideo.play();
      if (p && p.catch) p.catch(function () {});
    };
    var heroStop = function () { if (heroVideo.dataset.ready) heroVideo.pause(); };
    heroVideo.addEventListener('playing', function () {
      heroVideo.parentNode.classList.add('playing');
      if (heroPause && !reduce.matches) heroPause.hidden = false;
    });
    heroPlay();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        heroSeen = entries[0].isIntersecting;
        if (heroSeen) heroPlay(); else heroStop();
      }).observe(heroVideo.parentNode);
    }
    if (heroPause) heroPause.addEventListener('click', function () {
      heroHeld = !heroHeld;
      if (heroHeld) heroStop(); else heroPlay();
      heroPause.setAttribute('aria-pressed', heroHeld ? 'true' : 'false');
      heroPause.querySelector('[data-icon="pause"]').hidden = heroHeld;
      heroPause.querySelector('[data-icon="play"]').hidden = !heroHeld;
    });
    reduce.addEventListener && reduce.addEventListener('change', function () {
      if (reduce.matches) { heroStop(); heroVideo.parentNode.classList.remove('playing'); if (heroPause) heroPause.hidden = true; }
      else heroPlay();
    });
  }

  // Filme
  var films =Array.prototype.slice.call(document.querySelectorAll('[data-film]'));
  if (!films.length) return;
  var paused = false, loaded = document.readyState === 'complete';
  var button = document.querySelector('[data-motion-toggle]');
  function allowed() { return !reduce.matches && !saveData && !paused; }
  function attach(frame) {
    var video = frame.querySelector('video');
    if (!video || video.dataset.ready) return video;
    var base = frame.getAttribute('data-film'), size = small.matches ? '720' : '1080';
    var av1 = video.canPlayType('video/webm; codecs="av01.0.08M.10"');
    video.src = base + '-' + size + (av1 ? '.webm' : '.mp4');
    video.dataset.ready = '1';
    // AV1 failed to load or decode: fall back to H.264 once; if that fails too, the poster stays.
    video.addEventListener('error', function () {
      if (/\.webm$/.test(video.src)) { video.src = base + '-' + size + '.mp4'; if (frame.dataset.visible && allowed()) start(frame); }
    });
    video.addEventListener('playing', function () { frame.classList.add('playing'); });
    return video;
  }
  function start(frame) {
    if (!allowed() || !loaded || !frame.dataset.visible) return;
    var video = attach(frame);
    if (!video) return;
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }
  function stop(frame) { var v = frame.querySelector('video'); if (v && v.dataset.ready) v.pause(); }
  var watch = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.dataset.visible = '1'; start(e.target); }
      else { delete e.target.dataset.visible; stop(e.target); }
    });
  }, { rootMargin: '120px 0px' });
  films.forEach(function (f) { watch.observe(f); });
  // Videos warten, bis die Seite fertig ist, damit Text und Poster zuerst stehen.
  if (!loaded) window.addEventListener('load', function () { setTimeout(function () { loaded = true; films.forEach(start); }, 600); });
  if (button) {
    if (reduce.matches || saveData) button.hidden = true;
    button.addEventListener('click', function () {
      paused = !paused;
      films.forEach(function (f) { if (paused) stop(f); else start(f); });
      button.setAttribute('aria-pressed', paused ? 'true' : 'false');
      var de = doc.lang === 'de', label = button.querySelector('span');
      if (label) label.textContent = paused ? (de ? 'Film abspielen' : 'Play film') : (de ? 'Film anhalten' : 'Pause film');
    });
  }
  reduce.addEventListener && reduce.addEventListener('change', function () {
    films.forEach(function (f) { if (reduce.matches) { stop(f); f.classList.remove('playing'); } else start(f); });
  });
})();
