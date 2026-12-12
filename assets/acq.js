// Limerence — передача источника визита (?from=tt|ig) в ссылки на бота без собственного start.
// Без внешних запросов, куки и сторонних счётчиков; без JS ссылки работают как раньше.
(function (root) {
  var ALLOWED = { tt: 't', ig: 'i' };
  var STORAGE_KEY = 'limerence_from';
  var BOT_PATH = '/limerence_stories_bot';
  var START_PREFIX = 'c-site-social1-';

  function readAllowed(value) {
    if (typeof value !== 'string') return null;
    var v = value.toLowerCase();
    return Object.prototype.hasOwnProperty.call(ALLOWED, v) ? v : null;
  }

  function resolveSource(search, storage) {
    var fromParam = null;
    try {
      fromParam = readAllowed(new URLSearchParams(search || '').get('from'));
    } catch (e) {}

    if (fromParam) {
      if (storage) {
        try { storage.setItem(STORAGE_KEY, fromParam); } catch (e) {}
      }
      return ALLOWED[fromParam];
    }

    var saved = null;
    if (storage) {
      try { saved = readAllowed(storage.getItem(STORAGE_KEY)); } catch (e) {}
    }
    return saved ? ALLOWED[saved] : 'd';
  }

  function rewriteHref(href, code) {
    if (!href) return null;
    var url;
    try {
      url = new URL(href);
    } catch (e) {
      return null;
    }
    if (url.protocol !== 'https:' || url.hostname.toLowerCase() !== 't.me') return null;
    if (url.pathname.toLowerCase() !== BOT_PATH) return null;
    if (url.searchParams.has('start')) return null;
    url.searchParams.set('start', START_PREFIX + code);
    return url.toString();
  }

  function applyAttribution(doc, loc, storage) {
    var code = resolveSource(loc && loc.search, storage);
    var links = doc.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var next = rewriteHref(a.getAttribute('href'), code);
      if (next) a.setAttribute('href', next);
    }
    return code;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      applyAttribution: applyAttribution,
      resolveSource: resolveSource,
      rewriteHref: rewriteHref,
    };
  } else if (typeof document !== 'undefined' && typeof location !== 'undefined') {
    var storage = null;
    try { storage = root.sessionStorage; } catch (e) {}
    applyAttribution(document, location, storage);
  }
})(typeof window !== 'undefined' ? window : globalThis);
