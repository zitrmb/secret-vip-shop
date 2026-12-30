// BENUTZT-WENN: buyer opens success or their private collection. No analytics or Paddle here.
(function () {
  'use strict';
  // Language and paths come from <html lang data-root data-home>: site/licenses/ is English, site/de/licenses/ German.
  var html = document.documentElement;
  var API = 'https://license.secret.vip', root = html.getAttribute('data-root') || '../';
  // Same page-language rule as shop.js: /<code>/ path plus matching <html lang>, otherwise full English.
  var LOCALES = ['de'];
  function pageLanguage() {
    var lang = String(html.lang || '').toLowerCase(), path = String(location.pathname || '');
    return LOCALES.indexOf(lang) >= 0 && path.indexOf('/' + lang + '/') >= 0 ? lang : 'en';
  }
  var LANG = pageLanguage(), home = LANG === 'en' ? root : html.getAttribute('data-home') || root;
  var T = LANG === 'de' ? {
    requested: 'Wenn es zu dieser Adresse einen Kauf gibt, ist die Mail unterwegs. Kommt nichts an, schau im Spam-Ordner, nimm den Schlüssel aus deiner Kauf-Mail oder schreib uns.',
    requestBusy: 'Gerade sind viele Anfragen da. Bitte versuch es in 10 Minuten noch einmal. Klappt es dann nicht, geht es voraussichtlich spätestens morgen um diese Zeit weiter. Dein Schlüssel steht auch in deiner Kauf-Mail.',
    requestFailed: 'Gerade klappt der Versand nicht. Bitte versuche es gleich noch einmal oder nutze den Support.',
    bought: 'Gekauft. Gehört jetzt dir.', order: 'Deine Bestellung ist da.', license: ' Lizenz', licenses: ' Lizenzen',
    mailed: 'Schlüssel und Beleg sind per E-Mail unterwegs.', mailLater: 'Deine Lizenzen sind bereit. Die Schlüssel-Mail folgt; den Beleg schickt Paddle.',
    notLost: 'Dein Kauf geht nicht verloren. Wir prüfen weiter. Schlüssel und Beleg kommen auch per E-Mail.',
    longer: 'Die Bestätigung braucht etwas länger.',
    noRebuy: 'Du musst nicht erneut kaufen. Prüfe deine Kauf-Mail oder fordere deinen persönlichen Link an.',
    waiting: 'Wir warten auf deine Kaufbestätigung.',
    slow: 'Die Bestätigung braucht etwas länger. Du musst nicht erneut kaufen. Deine Kauf-Mail kommt unabhängig von dieser Seite.',
    confirmation: 'Deine Kaufbestätigung.', viaMail: 'Deine Kauf-Mail enthält deinen persönlichen Zugang. Du kannst ihn hier erneut anfordern.',
    show: 'anzeigen', hide: 'verbergen', copy: 'kopieren', copied: 'kopiert', showFirst: 'Bitte anzeigen', showFor: 'Schlüssel anzeigen für ',
    keyFailed: 'Bitte nutze deine Kauf-Mail oder versuche es erneut.', partOf: 'Gehört zu deiner Sammlung',
    upgrade: ['Dein Schlüssel schaltet ', ' frei. Gratis für alle, die ', ' haben.'], earlier: 'Frühere Version: ',
    mac: 'Für Mac laden', win: 'Für Windows laden', soon: 'Der Download kommt in Kürze.', inactive: 'Diese Lizenz ist nicht mehr aktiv.',
    computer: ' Computer gleichzeitig', computers: ' Computer gleichzeitig',
    receipt: 'Dein neuer Kauf ist hier. Alle früheren Käufe findest du mit dem persönlichen Link aus deiner Kauf-Mail.',
    empty: 'Deine Sammlung ist noch leer. Bei einem neuen Kauf erscheint dein Plugin hier.',
    openLink: 'Bitte öffne deinen persönlichen Link oder fordere ihn unten an.',
    again: 'Einen Moment bitte. Deine Sammlung lädt gleich von selbst.',
    unreachable: 'Deine Sammlung ist gerade nicht erreichbar. Bitte nutze deine Kauf-Mail oder versuche es erneut.',
    start: 'Öffne den persönlichen Link aus deiner Kauf-Mail. Oder fordere ihn hier an.'
  } : {
    requested: 'If there is a purchase for this address, the email is on its way. If nothing arrives, check your spam folder, use the key from your purchase email or write to us.',
    requestBusy: 'There are many requests right now. Please try again in 10 minutes. If that does not work, it should work again by this time tomorrow. Your key is also in your purchase email.',
    requestFailed: 'Sending does not work right now. Please try again in a moment or contact support.',
    bought: 'Purchased. It\'s yours now.', order: 'Your order is here.', license: ' license', licenses: ' licenses',
    mailed: 'Your key and receipt are on their way by email.', mailLater: 'Your licenses are ready. The key email follows; Paddle sends the receipt.',
    notLost: 'Your purchase is not lost. We keep checking. Your key and receipt also arrive by email.',
    longer: 'The confirmation is taking a little longer.',
    noRebuy: 'No need to buy again. Check your purchase email or request your personal link.',
    waiting: 'Waiting for your purchase confirmation.',
    slow: 'The confirmation is taking a little longer. No need to buy again. Your purchase email arrives independently of this page.',
    confirmation: 'Your purchase confirmation.', viaMail: 'Your purchase email contains your personal access. You can request it again here.',
    show: 'show', hide: 'hide', copy: 'copy', copied: 'copied', showFirst: 'Show it first', showFor: 'Show key for ',
    keyFailed: 'Please use your purchase email or try again.', partOf: 'Part of your collection',
    upgrade: ['Your key unlocks ', '. Free for everyone who owns ', '.'], earlier: 'Earlier version: ',
    mac: 'Download for Mac', win: 'Download for Windows', soon: 'The download is coming soon.', inactive: 'This license is no longer active.',
    computer: ' computer at a time', computers: ' computers at the same time',
    receipt: 'Your new purchase is here. You find all earlier purchases with the personal link from your purchase email.',
    empty: 'Your collection is still empty. After a new purchase, your plugin appears here.',
    openLink: 'Please open your personal link or request it below.',
    again: 'One moment, please. Your collection loads by itself shortly.',
    unreachable: 'Your collection is not reachable right now. Please use your purchase email or try again.',
    start: 'Open the personal link from your purchase email. Or request it here.'
  };
  var $ = function (id) { return document.getElementById(id); };
  var params = new URLSearchParams(location.hash.slice(1));
  var isSuccess = location.pathname.indexOf('/success/') >= 0;
  var receiptMode = !isSuccess && !!params.get('receipt');
  var access = params.get('access') || params.get('receipt') || '';
  var transaction = params.get('transaction_id') || '';
  // Fragments never enter HTTP; only this tab remembers the scoped link. No keys in storage.
  if (access) {
    try {
      sessionStorage.setItem('svp-' + (isSuccess ? 'checkout' : 'library-current'), access);
      if (!isSuccess) { sessionStorage.setItem('svp-library-mode', receiptMode ? 'receipt' : 'mail'); sessionStorage.setItem('svp-library-transaction', transaction); }
    } catch (_) {}
    history.replaceState(null, '', location.pathname + location.search);
  } else {
    try {
      access = sessionStorage.getItem('svp-' + (isSuccess ? 'checkout' : 'library-current')) || '';
      if (!isSuccess) { receiptMode = sessionStorage.getItem('svp-library-mode') === 'receipt'; transaction = sessionStorage.getItem('svp-library-transaction') || ''; }
    } catch (_) {}
  }
  function auth(extra) { return Object.assign({ access: access, receipt: receiptMode, transaction_id: transaction }, extra || {}); }
  async function post(path, body) {
    var ctrl = new AbortController(), timer = setTimeout(function () { ctrl.abort(); }, 10000);
    try {
      var r = await fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctrl.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!r.ok) { var e = new Error('request'); e.status = r.status; throw e; }
      return await r.json();
    } finally { clearTimeout(timer); }
  }
  $('request-form').onsubmit = async function (ev) {
    ev.preventDefault();
    var b = $('request-form').querySelector('button'); b.disabled = true;
    try {
      await post('/v1/library/request', { email: $('email').value.trim() });
      $('request-note').textContent = T.requested;
    } catch (e) { $('request-note').textContent = e.status === 429 ? T.requestBusy : T.requestFailed; }
    finally { b.disabled = false; }
  };
  // The products of a list that a licence opens, newest first.
  function productsFor(entries, product) {
    return Object.keys(entries).filter(function (name) { return (entries[name].license_product || name) === product; })
      .map(function (name) { return entries[name]; }).sort(newerFirst);
  }
  // Name and picture come from this purchase, never from the page. Several products, an unknown one or no answer: no card.
  async function showBought(receipt) {
    try {
      var answers = await Promise.all([
        post('/v1/library', { access: receipt.get('receipt') || '', receipt: true, transaction_id: receipt.get('transaction_id') || '' }),
        fetch(root + 'downloads.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : {}; })
      ]);
      var bought = answers[0].licenses.map(function (license) { return license.product; });
      if (!bought.length || bought.some(function (product) { return product !== bought[0]; })) return;
      var found = productsFor(answers[1].plugins || {}, bought[0])[0];
      if (!found || !found.name) return;
      var image = safeDownload(found.image);
      if (image) { $('bought-image').src = image; $('bought-image').hidden = false; }
      $('bought-name').textContent = found.name;
      $('bought').hidden = false;
    } catch (_) {}
  }
  if ($('reward')) {
    try { sessionStorage.removeItem('svp-paid-receipt'); } catch (_) {}
    var run = 0, pollTimer, delayTimer;
    // Null-sicher: eine noch zwischengespeicherte alte Seite ohne den Link darf das Warten nie brechen.
    function backShop(on) { var b = $('back-shop'); if (b) b.hidden = !on; }
    async function poll(myRun, started) {
      if (myRun !== run) return;
      var wait = 3000;
      try {
        var result = await post('/v1/checkout/status', { access: access, transaction_id: params.get('transaction_id') || '' });
        if (myRun !== run) return;
        if (result.state === 'ready') {
          clearTimeout(delayTimer);
          $('result-title').textContent = result.licenses ? T.bought : T.order;
          $('purchase-count').textContent = result.licenses + (result.licenses === 1 ? T.license : T.licenses);
          $('purchase-note').hidden = true; $('purchase-confirmed').hidden = false;
          $('delay-note').hidden = true; $('retry').hidden = true; backShop(false);
          $('reward').classList.add('ready');
          $('mail-note').textContent = result.mailed ? T.mailed : T.mailLater;
          var link = new URL(result.collection_url);
          // The server may link either language; the buyer stays in the language of this page.
          if (['https://plugins.secret.vip', 'https://secret-audio.com', location.origin].includes(link.origin) && /^\/([a-z]{2}\/)?licenses\/$/.test(link.pathname)) $('open-library').href = home + 'licenses/' + link.hash;
          showBought(new URLSearchParams(link.hash.slice(1)));
          $('request').hidden = true;
          return;
        }
      } catch (_) {
        wait = 8000;
        $('delay-note').hidden = false;
        $('delay-note').textContent = T.notLost;
      }
      if (myRun !== run) return;
      if (Date.now() - started >= 120000) {
        $('purchase-note').textContent = T.longer;
        $('delay-note').textContent = T.noRebuy;
        $('delay-note').hidden = false; $('retry').hidden = false; $('request').hidden = false; backShop(true);
        return;
      }
      pollTimer = setTimeout(function () { poll(myRun, started); }, wait);
    }
    function start() {
      clearTimeout(pollTimer); clearTimeout(delayTimer);
      $('retry').hidden = true; $('purchase-note').hidden = false;
      $('purchase-note').textContent = T.waiting;
      var myRun = ++run;
      delayTimer = setTimeout(function () {
        $('delay-note').textContent = T.slow;
        $('delay-note').hidden = false;
        // Ohne echten Kauf (Seite direkt geoeffnet) nie endlos warten: der Weg zurueck zum Shop.
        backShop(true);
      }, 15000);
      poll(myRun, Date.now());
    }
    $('retry').onclick = start;
    if (/^[a-f0-9]{64}$/.test(access)) start();
    else {
      $('result-title').textContent = T.confirmation;
      $('purchase-note').textContent = T.viaMail;
      backShop(true);
    }
    window.addEventListener('pagehide', function () { ++run; clearTimeout(pollTimer); clearTimeout(delayTimer); });
    return;
  }
  var downloadData = {}, offset = 0, loading = false, groups = {}, tries = 0, againTimer;
  function safeDownload(value) {
    if (!value) return '';
    try {
      var u = new URL(value, new URL(root, location.href));
      if (u.origin === location.origin || (u.protocol === 'https:' && ['plugins.secret.vip', 'github.com', 'objects.githubusercontent.com'].includes(u.hostname))) return u.href;
    } catch (_) {}
    return '';
  }
  function newerFirst(a, b) {
    var x = String(a.version || '').split('.'), y = String(b.version || '').split('.');
    for (var i = 0; i < Math.max(x.length, y.length); i++) { var d = (Number(y[i]) || 0) - (Number(x[i]) || 0); if (d) return d; }
    return 0;
  }
  function el(tag, text, className) {
    var node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node;
  }
  async function reveal(license, target, button) {
    button.disabled = true;
    try {
      var res = await post('/v1/library/key', auth({ license_id: license.license_id }));
      target.textContent = res.key; target.dataset.shown = 'yes'; button.textContent = T.hide;
    } catch (_) { target.textContent = T.keyFailed; }
    finally { button.disabled = false; }
  }
  function card(license) {
    var entries = downloadData.plugins || {};
    var matches = productsFor(entries, license.product);
    var download = matches[0] || {};
    var group = groups[license.product];
    if (!group) {
      var article = el('article', '', 'plugin');
      var image = safeDownload(download.image);
      if (image) { var img = el('img'); img.src = image; img.alt = license.title; article.appendChild(img); }
      else { var art = el('div', '◇', 'number'); art.setAttribute('aria-hidden', 'true'); article.appendChild(art); }
      article.appendChild(el('span', T.partOf, 'eyebrow'));
      article.appendChild(el('h3', matches.length > 1 && download.name ? download.name : license.title));
      var counter = el('p', '', 'quiet'), downloads = el('div', '', 'downloads');
      article.append(counter, downloads); $('plugins').appendChild(article);
      group = groups[license.product] = { article: article, downloads: downloads, counter: counter, count: 0, active: false };
    }
    group.count++;
    group.counter.textContent = group.count + (group.count === 1 ? T.license : T.licenses);
    if (!license.revoked && !group.active) {
      group.active = true; group.downloads.replaceChildren();
      [['mac', T.mac], ['win', T.win]].forEach(function (pair) {
        var url = safeDownload(download[pair[0]]); if (!url) return;
        var version = download[pair[0] + '_version'] || download.version;
        var a = el('a', pair[1] + (version ? ' ' + version : ''), 'button'); a.href = url; group.downloads.appendChild(a);
      });
      if (!group.downloads.children.length) group.downloads.appendChild(el('p', T.soon, 'quiet'));
      if (matches.length > 1 && download.name && matches[1].name) group.downloads.appendChild(el('p', T.upgrade[0] + download.name + T.upgrade[1] + matches[1].name + T.upgrade[2], 'quiet'));
      matches.slice(1).forEach(function (older) {
        var line = el('p', T.earlier + (older.name || license.title), 'quiet');
        [['mac', 'Mac'], ['win', 'Windows']].forEach(function (pair) {
          var url = safeDownload(older[pair[0]]); if (!url) return;
          var a = el('a', pair[1] + ' ' + (older[pair[0] + '_version'] || older.version || '')); a.href = url;
          line.append(' · ', a);
        });
        group.downloads.appendChild(line);
      });
    } else if (!group.active && !group.downloads.children.length) group.downloads.appendChild(el('p', T.inactive, 'quiet'));
    var row = el('div', '', 'license');
    row.appendChild(el('p', license.machines + (license.machines === 1 ? T.computer : T.computers), 'quiet'));
    var key = el('span', '•••• •••• •••• ••••', 'key'); key.setAttribute('data-detail', ''); row.appendChild(key);
    if (!license.revoked) {
      var actions = el('div', '', 'actions'), show = el('button', T.show, 'secondary'), copy = el('button', T.copy, 'secondary');
      show.setAttribute('aria-label', T.showFor + license.title);
      show.onclick = function () {
        if (key.dataset.shown) { key.textContent = '•••• •••• •••• ••••'; delete key.dataset.shown; show.textContent = T.show; }
        else reveal(license, key, show);
      };
      copy.onclick = async function () {
        copy.disabled = true;
        try {
          var res = await post('/v1/library/key', auth({ license_id: license.license_id }));
          await navigator.clipboard.writeText(res.key); copy.textContent = T.copied;
        } catch (_) { copy.textContent = T.showFirst; }
        finally { copy.disabled = false; setTimeout(function () { copy.textContent = T.copy; }, 2500); }
      };
      actions.append(show, copy); row.appendChild(actions);
    }
    group.article.appendChild(row);
  }
  async function loadCollection() {
    if (loading) return; loading = true; clearTimeout(againTimer);
    try {
      var result = await post('/v1/library', auth({ offset: offset }));
      $('request').hidden = !receiptMode; $('private-collection').hidden = false;
      $('collection-note').textContent = receiptMode ? T.receipt : ''; $('total').textContent = result.total;
      result.licenses.forEach(card); offset = result.next;
      $('next-page').hidden = result.next === null;
      if (!result.licenses.length && !$('plugins').children.length) $('collection-note').textContent = T.empty;
      tries = 0;
    } catch (e) {
      // A busy moment passes: the page asks again by itself, a little later each time.
      var again = e.status !== 401 && tries < 5;
      $('collection-note').textContent = e.status === 401 ? T.openLink : again ? T.again : T.unreachable;
      if (again) againTimer = setTimeout(loadCollection, (4000 << tries++) + Math.random() * 3000);
      else { tries = 0; $('request').hidden = false; }
    } finally { loading = false; }
  }
  $('next-page').onclick = loadCollection;
  async function init() {
    try {
      var r = await fetch(root + 'downloads.json', { cache: 'no-store' }); if (r.ok) downloadData = await r.json();
    } catch (_) {}
    var center = downloadData.control_center || {}, link = safeDownload(center.mac);
    if (center.enabled === true && link) { $('control-download').href = link; $('control-download').hidden = false; $('control-soon').hidden = true; }
    if (access) await loadCollection();
    else $('collection-note').textContent = T.start;
  }
  window.addEventListener('pagehide', function () { clearTimeout(againTimer); document.querySelectorAll('.key').forEach(function (k) { k.textContent = '•••• •••• •••• ••••'; delete k.dataset.shown; }); });
  init();
})();
