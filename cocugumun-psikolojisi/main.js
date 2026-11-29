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

  /* 2) Program bölümündeki soluk kareler */
  var field = $('.sq-field');
  if (field) {
    for (var k = 0; k < 20; k++) {
      var sq = document.createElement('span');
      sq.className = 'grid-sq';
      sq.style.left = (Math.floor(Math.random() * 30) * 48 - 10) + 'px';
      sq.style.top = (Math.floor(Math.random() * 6) * 48 + 6) + 'px';
      sq.style.animationDelay = (-Math.random() * 4).toFixed(2) + 's';
      sq.style.animationDuration = (1.6 + Math.random() * 2.4).toFixed(2) + 's';
      field.appendChild(sq);
    }
  }

  /* 3) Akşam sahnesindeki ateş böcekleri */
  var flies = $('#fireflies');
  if (flies && !reduce) {
    for (var f = 0; f < 16; f++) {
      var fl = document.createElement('span');
      fl.className = 'firefly';
      fl.style.left = (Math.random() * 100).toFixed(1) + '%';
      fl.style.bottom = (4 + Math.random() * 22).toFixed(1) + '%';
      fl.style.setProperty('--dx', (Math.random() * 160 - 80).toFixed(0) + 'px');
      fl.style.animationDuration = (9 + Math.random() * 9).toFixed(1) + 's';
      fl.style.animationDelay = (-Math.random() * 15).toFixed(1) + 's';
      flies.appendChild(fl);
    }
  }

  /* 4) Kaydırınca belirme + sayaçlar */
  $$('.cards .reveal, .tickets .reveal, .six .reveal').forEach(function (el) {
    var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.setProperty('--d', (idx % 3) * 0.09 + 's');
  });

  function runCounters() {
    $$('.ticket b').forEach(function (b) {
      var to = parseFloat(b.dataset.to), suf = b.dataset.suf || '';
      if (reduce) { b.textContent = to + suf; return; }
      var t0 = null;
      (function tick(t) {
        if (t0 === null) t0 = t;
        var p = Math.min(1, (t - t0) / 1600);
        b.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf;
        if (p < 1) requestAnimationFrame(tick);
      })(performance.now());
    });
  }

  var counted = false;
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        if (!counted && e.target.classList.contains('ticket')) { counted = true; runCounters(); }
        io.unobserve(e.target);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal, .split, .footer').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal, .split, .footer').forEach(function (el) { el.classList.add('in'); });
    runCounters();
  }

  /* 5) Kaydırmaya bağlı hareket: ağaç büyür, hero metni hafifçe kayar */
  var program = $('.program'), tree = $('.tree'), copy = $('.hero-copy'), hero = $('.hero');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var vh = window.innerHeight;
    if (program && tree) {
      var r = program.getBoundingClientRect();
      var p = (vh * 0.9 - r.top) / (r.height * 0.75);
      tree.style.setProperty('--grow', Math.max(0, Math.min(1, p)).toFixed(3));
    }
    if (copy && hero && !reduce && window.innerWidth > 760) {
      var y = Math.min(window.scrollY, hero.offsetHeight);
      copy.style.transform = 'translateY(' + (-y * 0.18).toFixed(1) + 'px)';
    }
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* 6) Çevrilen kartlar */
  $$('.flip').forEach(function (card) {
    card.addEventListener('click', function () {
      card.setAttribute('aria-pressed', card.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    });
  });

  /* 7) Üç adımlı akordeon (masaüstü) */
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

  /* 8) Üyelik penceresi (taslak: hiçbir veri gönderilmez ya da saklanmaz) */
  var dlg = $('#uye'), form = $('#uyeForm'), msg = $('#uyeMesaj');
  var title = $('#uyeBaslik'), sub = $('#uyeAlt'), send = $('#uyeGonder'), sw = $('#uyeDegis');
  function setMode(mode) {
    var giris = mode === 'giris';
    dlg.classList.toggle('is-giris', giris);
    title.textContent = giris ? 'Giriş yap' : 'Üye ol';
    sub.textContent = giris ? 'Planınıza kaldığınız yerden devam edin.' : 'Planınızın kaydedilmesi için bir hesap açın.';
    send.textContent = giris ? 'Giriş yap' : 'Üye ol';
    sw.textContent = giris ? 'Hesabınız yok mu? Üye olun' : 'Zaten üye misiniz? Giriş yapın';
    msg.hidden = true;
  }
  $$('[data-open="uye"]').forEach(function (b) {
    b.addEventListener('click', function () {
      setMode(b.dataset.mode || 'uye');
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    });
  });
  $$('[data-close]', dlg).forEach(function (b) { b.addEventListener('click', function () { dlg.close(); }); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  sw.addEventListener('click', function () { setMode(dlg.classList.contains('is-giris') ? 'uye' : 'giris'); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.reset();
    msg.hidden = false;
  });

  /* 9) Henüz hazır olmayan bağlantılar */
  $$('[data-soon]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); a.textContent = a.textContent.replace(/ \(yakında\)$/, '') + ' (yakında)'; });
  });
})();
