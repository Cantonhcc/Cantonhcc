(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* 1) Başlıkları kelime kelime böl (yumuşak belirme için) */
  $$('.split').forEach(function (el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span');
            s.className = 'w'; s.textContent = part; s.style.setProperty('--i', i++);
            frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') { walk(n); }
      });
    })(el);
  });

  /* 2) Açılış sahnesinde ışıkta süzülen toz zerreleri */
  var motes = $('#motes');
  if (motes && !reduce) {
    for (var m = 0; m < 22; m++) {
      var mt = document.createElement('span');
      mt.className = 'mote';
      var size = (2 + Math.random() * 3).toFixed(1);
      mt.style.width = mt.style.height = size + 'px';
      mt.style.left = (8 + Math.random() * 84).toFixed(1) + '%';
      mt.style.top = (30 + Math.random() * 60).toFixed(1) + '%';
      mt.style.setProperty('--dx', (Math.random() * 140 - 50).toFixed(0) + 'px');
      mt.style.setProperty('--dy', (-60 - Math.random() * 160).toFixed(0) + 'px');
      mt.style.animationDuration = (9 + Math.random() * 10).toFixed(1) + 's';
      mt.style.animationDelay = (-Math.random() * 18).toFixed(1) + 's';
      motes.appendChild(mt);
    }
  }

  /* 2b) Videolar: ekran genişliğine göre dosya seç, görünürken oynat */
  var small = window.matchMedia('(max-width: 760px)').matches;
  $$('video[data-src]').forEach(function (v) {
    if (reduce) return; // hareketi azalt tercihi: yalnızca kapak görseli
    var loaded = false;
    function load() {
      if (loaded) return;
      loaded = true;
      v.src = small && v.dataset.srcSm ? v.dataset.srcSm : v.dataset.src;
      v.load();
    }
    if (!('IntersectionObserver' in window)) { load(); v.play().catch(function () {}); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { load(); v.play().catch(function () {}); }
        else if (loaded) { v.pause(); }
      });
    }, { rootMargin: '200px 0px' }).observe(v);
  });

  /* 3) Kaydırınca belirme + sayaçlar */
  $$('.cards .reveal, .stats .reveal, .six .reveal').forEach(function (el) {
    var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.setProperty('--d', (idx % 3) * 0.09 + 's');
  });

  function runCounters() {
    $$('.stat b').forEach(function (b) {
      var to = parseFloat(b.dataset.to);
      if (reduce) { b.textContent = to; return; }
      var t0 = null;
      (function tick(t) {
        if (t0 === null) t0 = t;
        var p = Math.min(1, (t - t0) / 1600);
        b.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      })(performance.now());
    });
  }

  var counted = false;
  var targets = $$('.reveal, .split');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        if (!counted && e.target.classList.contains('stat')) { counted = true; runCounters(); }
        io.unobserve(e.target);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('in'); });
    runCounters();
  }

  /* 4) Kaydırmaya bağlı hafif derinlik (görseller metinden yavaş kayar) */
  var layers = [
    { el: $('.hero-img'), box: $('.hero'), k: 0.16 },
    { el: $('.program-photo img'), box: $('.program-photo'), k: -0.10 },
    { el: $('.cta-img'), box: $('.cta'), k: -0.10 }
  ].filter(function (l) { return l.el && l.box; });
  var ticking = false;
  function onScroll() {
    ticking = false;
    if (reduce) return;
    var vh = window.innerHeight;
    layers.forEach(function (l) {
      var r = l.box.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80) return;
      var centre = r.top + r.height / 2 - vh / 2;
      var y = l.box.classList.contains('hero') ? window.scrollY * l.k : centre * l.k;
      l.el.style.setProperty('--py', y.toFixed(1) + 'px');
    });
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* 5) Çevrilen kartlar */
  $$('.flip').forEach(function (card) {
    card.addEventListener('click', function () {
      card.setAttribute('aria-pressed', card.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    });
  });

  /* 6) Üç adımlı akordeon (masaüstü) */
  var panels = $$('.panel');
  function activate(p) {
    if (window.innerWidth <= 760) return;
    panels.forEach(function (x) { x.classList.toggle('is-active', x === p); });
  }
  panels.forEach(function (p) {
    p.addEventListener('mouseenter', function () { activate(p); });
    p.addEventListener('focus', function () { activate(p); });
    p.addEventListener('click', function () { activate(p); });
  });

  /* 7) Üyelik penceresi (taslak: hiçbir veri gönderilmez ya da saklanmaz) */
  var dlg = $('#uye'), form = $('#uyeForm'), msg = $('#uyeMesaj');
  var title = $('#uyeBaslik'), sub = $('#uyeAlt'), send = $('#uyeGonder'), sw = $('#uyeDegis');
  function setMode(mode) {
    var giris = mode === 'giris';
    dlg.classList.toggle('is-giris', giris);
    title.textContent = giris ? 'Giriş yap' : 'Üye ol';
    sub.textContent = giris ? 'Adımlarına kaldığın yerden devam et.' : 'Adımlarının kaydedilmesi için bir hesap aç.';
    send.textContent = giris ? 'Giriş yap' : 'Üye ol';
    sw.textContent = giris ? 'Hesabın yok mu? Üye ol' : 'Zaten üye misin? Giriş yap';
    msg.hidden = true;
  }
  function openSignup(mode) {
    setMode(mode || 'uye');
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }
  window.CP_openSignup = openSignup;
  $$('[data-open="uye"]').forEach(function (b) {
    b.addEventListener('click', function () { openSignup(b.dataset.mode); });
  });
  $$('[data-close]', dlg).forEach(function (b) { b.addEventListener('click', function () { dlg.close(); }); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  sw.addEventListener('click', function () { setMode(dlg.classList.contains('is-giris') ? 'uye' : 'giris'); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.reset();
    msg.hidden = false;
  });

  /* 8) Henüz hazır olmayan bağlantılar */
  $$('[data-soon]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); a.textContent = a.textContent.replace(/ \(yakında\)$/, '') + ' (yakında)'; });
  });
})();
