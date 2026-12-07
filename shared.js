/* Vinay & Varsha — shared helpers (language, storage, photo-wall API, notify form) */
(function () {
  var CFG = window.INVITE_CONFIG || {};
  var API = String(CFG.photoWallUrl || '').trim();
  var VV = (window.VV = {});

  VV.cfg = CFG;
  VV.connected = /^https:\/\/script\.google(usercontent)?\.com\//.test(API);

  VV.store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- language ---------- */
  VV.lang = VV.store.get('vv-lang') === 'te' ? 'te' : 'en';
  VV.t = function (en, te) { return VV.lang === 'te' ? te : en; };
  var langListeners = [];
  VV.onLang = function (fn) { langListeners.push(fn); };
  VV.setLang = function (l) {
    VV.lang = l === 'te' ? 'te' : 'en';
    document.documentElement.setAttribute('data-lang', VV.lang);
    VV.store.set('vv-lang', VV.lang);
    document.querySelectorAll('.lang-switch button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === VV.lang));
    });
    document.querySelectorAll('[data-ph-en]').forEach(function (el) {
      el.setAttribute('placeholder', el.getAttribute(VV.lang === 'te' ? 'data-ph-te' : 'data-ph-en'));
    });
    langListeners.forEach(function (fn) { fn(VV.lang); });
  };
  document.addEventListener('DOMContentLoaded', function () {
    VV.setLang(VV.lang);
    document.querySelectorAll('.lang-switch button').forEach(function (b) {
      b.addEventListener('click', function () { VV.setLang(b.getAttribute('data-lang')); });
    });
    var img = document.querySelectorAll('img[data-couple]');
    img.forEach(function (el) { if (CFG.coupleImage) el.src = CFG.coupleImage; });
  });

  /* ---------- photo-wall API (Google Apps Script) ---------- */
  VV.get = function (params) {
    var url = API + (API.indexOf('?') > -1 ? '&' : '?') + new URLSearchParams(params).toString();
    return fetch(url, { method: 'GET', redirect: 'follow' }).then(function (r) { return r.json(); });
  };
  VV.post = function (body) {
    // text/plain keeps this a "simple" request, which Apps Script accepts cross-origin.
    return fetch(API, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); });
  };

  /* ---------- notify-me form ---------- */
  VV.bindNotify = function (form) {
    if (!form) return;
    var status = form.querySelector('.status');
    var btn = form.querySelector('button[type="submit"]');
    function say(en, te, err) {
      status.textContent = VV.t(en, te);
      status.classList.toggle('err', !!err);
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (form.elements.name.value || '').trim();
      var contact = (form.elements.contact.value || '').trim();
      var isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact);
      var digits = contact.replace(/[^\d]/g, '');
      var isPhone = /^[+\d][\d\s().-]*$/.test(contact) && digits.length >= 8 && digits.length <= 15;
      if (!isEmail && !isPhone) {
        say('Please enter a valid email address or phone number.', 'దయచేసి సరైన ఈమెయిల్ లేదా ఫోన్ నంబర్ ఇవ్వండి.', true);
        form.elements.contact.focus();
        return;
      }
      if (!VV.connected) {
        say('Almost ready! Sign-ups open in a day or two — please try again then.', 'త్వరలో సిద్ధం! ఒకటి రెండు రోజుల్లో మళ్ళీ ప్రయత్నించండి.', true);
        return;
      }
      btn.disabled = true;
      say('Saving…', 'సేవ్ చేస్తున్నాం…');
      VV.post({ action: 'notify', name: name, contact: contact, type: isEmail ? 'email' : 'phone', lang: VV.lang })
        .then(function (res) {
          if (!res || !res.ok) throw new Error(res && res.error);
          form.reset();
          say('You’re on the list! We’ll let you know when the photos are ready.', 'మీ వివరాలు నమోదయ్యాయి! ఫోటోలు సిద్ధమైనప్పుడు తెలియజేస్తాం.');
        })
        .catch(function () {
          say('Something went wrong. Please try again in a moment.', 'ఏదో పొరపాటు జరిగింది. కొద్దిసేపటి తర్వాత మళ్ళీ ప్రయత్నించండి.', true);
        })
        .finally(function () { btn.disabled = false; });
    });
  };

  /* ---------- scroll reveal ---------- */
  VV.reveal = function (root) {
    var els = (root || document).querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  };
})();

/* Home-screen app: register the helper that keeps a copy for weak signal.
   Only on the real site (https), never inside a preview frame. */
(function () {
  try {
    if (!('serviceWorker' in navigator) || window.self !== window.top) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost') return;
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  } catch (e) {}
})();
