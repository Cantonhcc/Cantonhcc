/* Başlangıç formu (taslak).
   - Çocuğun adı, doğum tarihi, sağlık bilgisi ya da serbest metin SORULMAZ.
   - Cevaplar yalnızca bu sayfanın belleğinde tutulur; hiçbir yere gönderilmez, saklanmaz.
   - Konu alanları ve adım metinleri örnek taslaktır; yayından önce gözden geçirilecek. */
(function () {
  'use strict';

  /* ---------- Konu alanları ve durumlar ---------- */
  var AREAS = [
    { k: 'ofke', t: 'Öfke ve patlamalar',
      first: 'Öfke çoğu zaman bir ihtiyacın sesidir. Bu adımda patlamalardan hemen önce ne olduğuna bakacaksın: yorgunluk, açlık, bir geçiş anı ya da bir “hayır” cevabı.',
      items: ['Evde öfke nöbeti', 'Markette, sokakta ya da misafirlikte kriz', 'Vurma, ısırma, itme', 'Eşya fırlatma ya da kırma', 'Bağırma, kötü söz', { t: 'Öfkelenince kendine zarar verme', flag: true }] },
    { k: 'inat', t: 'İnatlaşma ve kurallar',
      first: '“Hayır” demek, kendi başına karar verebildiğini denemenin yoludur. Bu adımda gün içinde ona kaç gerçek seçim bıraktığına bakacaksın.',
      items: ['Her şeye “hayır” deme', 'Söyleneni defalarca tekrarlatma', 'Sabah hazırlanma', 'Oyuncakları toplama', 'Ödev ve sorumluluklar', '“Hayır” dediğimde ısrar ve pazarlık'] },
    { k: 'kaygi', t: 'Kaygı ve korkular',
      first: 'Korku ikna edilerek değil, anlaşılarak küçülür. Bu adımda kaygının ne zaman arttığına ve o an ona ne söylediğine bakacaksın.',
      items: ['Benden ayrılırken ağlama', 'Okula ya da kreşe gitmek istememe', 'Karanlık ya da yalnız kalma korkusu', 'Yeni ortamlarda çekingenlik', 'Hata yapmaktan korkma', 'Sık sık “ya şöyle olursa” diye sorma'] },
    { k: 'kardes', t: 'Kardeş ilişkileri',
      first: 'Kıskançlık sevgi eksikliği değil, pay alma kaygısıdır. Bu adımda her çocukla baş başa kaldığın anlara bakacaksın.',
      items: ['Yeni kardeşe alışma', 'Kıskançlık', 'Sürekli kavga', '“Onu daha çok seviyorsun” sözleri', 'Paylaşamama'] },
    { k: 'ekran', t: 'Ekran',
      first: 'Ekranı bırakmak yetişkin için bile zordur. Bu adımda ekranın günün hangi boşluğunu doldurduğuna bakacaksın.',
      items: ['Ekranı bırakırken kriz', 'Sürekli telefon ya da tablet isteme', 'Süre pazarlığı', 'Ekran olmayınca sıkılma', 'Yemekte ya da yatmadan önce ekran'] },
    { k: 'iletisim', t: 'İletişim ve duygular',
      first: 'Çocuklar çoğu şeyi sözle değil, oyunla anlatır. Bu adımda soru sormak yerine yanında durmayı deneyeceksin.',
      items: ['Anlatmama, içine kapanma', 'Yalan söyleme', 'Sık ağlama, mızmızlanma', 'Küsme, surat asma', 'Sürekli ilgi isteme', 'Duygusunu söyleyememe'] },
    { k: 'arkadas', t: 'Arkadaş ilişkileri',
      first: 'Arkadaşlık evde prova edilir. Bu adımda oyun sırasında sıra beklemeyi ve kaybetmeyi nasıl karşıladığına bakacaksın.',
      items: ['Arkadaş edinmekte zorlanma', 'Paylaşmama, oyunu bozma', 'Dışlanma', 'Zorbalığa uğrama', 'Arkadaşlarına sert davranma'] },
    { k: 'rutin', t: 'Günlük rutinler',
      first: 'Rutinler tartışmayı azaltır, çünkü kararı sen değil saat verir. Bu adımda günün en zor geçiş anını seçeceksin.',
      items: ['Yatma saatine direnme', 'Gece kalkıp yanıma gelme', 'Yemek seçme, sofrada inat', 'Tuvalet alışkanlığında inatlaşma', 'Parktan ya da oyundan ayrılırken zorlanma'] },
    { k: 'degisim', t: 'Aile içi değişimler',
      first: 'Büyük değişimlerde çocuk önce güvende olup olmadığını yoklar. Bu adımda hayatında değişmeyen şeyleri görünür kılacaksın.',
      items: ['Taşınma ya da okul değişikliği', 'Ayrılık ya da boşanma', 'Bir yakının kaybı', 'Ebeveynden uzun süre ayrı kalma'] }
  ];
  var LADDER = [
    ['Gör', 'Ne zaman, nerede, neyin ardından oluyor? Davranışın altındaki ihtiyacı fark et.'],
    ['Bağ kur', 'Oyun vakti ve duyguyu söze dökmek.'],
    ['Sınırı sakin koy', 'Kısa, net, tutarlı. Ödül de ceza da yok.'],
    ['Birlikte çöz', 'Seçenek sun, çözümü onunla birlikte bul.'],
    ['Sürdür', 'Zor günler için plan; kırılınca onarmak.']
  ];
  var PLAY_LADDER = [
    ['Başla', ''],
    ['Eşlik et', 'Yönlendirmeden izlemek, gördüğünü söze dökmek.'],
    ['Duyguyu yansıt', 'Oyunda gördüğün duyguya ad koymak.'],
    ['Oyunda sınır', 'Oyun bozulmadan sınırı sakin söylemek.'],
    ['Güne taşı', 'Oyundaki dili günün geri kalanına yaymak.']
  ];
  var areaBy = {};
  AREAS.forEach(function (a) { areaBy[a.k] = a; });
  var itemText = function (it) { return typeof it === 'string' ? it : it.t; };
  window.CP_SITUATION_COUNT = AREAS.reduce(function (n, a) { return n + a.items.length; }, 0);

  /* ---------- Sorular ---------- */
  var F = {
    yas: { key: 'yas', kind: 'single', label: 'Çocuğun kaç yaşında?', hint: 'Birden fazla çocuğun varsa şimdilik en çok zorlandığını düşün.', opts: ['2–3', '4–6', '7–9', '10–11'] },
    kim: { key: 'kim', kind: 'single', label: 'Sen kimsin?', opts: ['Anne', 'Baba', 'Büyükanne ya da dede', 'Başka bir bakım veren'] },
    cocuk: { key: 'cocuk', kind: 'single', label: 'Evde kaç çocuk var?', opts: ['1', '2', '3 ve üzeri'] },
    alan: { key: 'alan', kind: 'multi', max: 3, label: 'Seni en çok hangi alanlar zorluyor?', hint: 'En fazla üç tane seç.', opts: AREAS.map(function (a) { return { v: a.k, t: a.t }; }) },
    zaman: { key: 'zaman', kind: 'multi', label: 'En çok ne zaman oluyor?', hint: 'Uyanların hepsini seç.', opts: ['Sabah hazırlanırken', 'Okul ya da kreş dönüşü', 'Yemekte', 'Yatmadan önce', 'Ekran kapanınca', 'Dışarıdayken', 'Kardeşiyle birlikteyken', 'Yorgun ya da açken'] },
    tepki: { key: 'tepki', kind: 'multi', label: 'O an genelde ne yapıyorsun?', hint: 'Doğru ya da yanlış cevap yok; hepimiz bunların çoğunu yapıyoruz.', opts: ['Sesimi yükseltiyorum', 'Uzun uzun açıklıyorum', 'Görmezden geliyorum', 'İstediğini veriyorum', 'Ceza ya da mahrumiyet uyguluyorum', 'Sarılıp sakinleşmesini bekliyorum', 'Ne yapacağımı bilemiyorum'] },
    oyun: { key: 'oyun', kind: 'single', label: 'Baş başa, telefonsuz oyun ne sıklıkta?', opts: ['Neredeyse hiç', 'Haftada bir iki', 'Çoğu gün', 'Her gün'] },
    sure: { key: 'sure', kind: 'single', label: 'Günde ne kadar ayırabilirsin?', opts: ['5 dakika', '10 dakika', '15 dakika ve üzeri'] },
    hedef: { key: 'hedef', kind: 'multi', max: 2, label: 'En çok neyi istiyorsun?', hint: 'En fazla iki tane seç.', opts: ['Daha az kavga', 'Daha sakin kalabilmek', 'Sınır koyabilmek', 'Daha yakın olmak', 'Onu daha iyi anlamak'] }
  };
  var FREQ = ['Ayda birkaç kez', 'Haftada birkaç kez', 'Her gün', 'Günde birkaç kez'];

  var S = { i: 0, a: {} };

  function steps() {
    var list = [{ type: 'intro' }, { fields: [F.yas] }, { fields: [F.kim, F.cocuk] }, { fields: [F.alan] }];
    (S.a.alan || []).forEach(function (k) {
      var a = areaBy[k];
      list.push({ title: a.t, fields: [
        { key: 'd_' + k, kind: 'multi', label: 'Hangileri yaşanıyor?', hint: 'Uyanların hepsini seç.', opts: a.items.map(itemText) },
        { key: 's_' + k, kind: 'single', label: 'Ne sıklıkta?', opts: FREQ },
        { key: 'z_' + k, kind: 'scale', label: 'Seni ne kadar zorluyor?' }
      ] });
    });
    list.push({ fields: [F.zaman] }, { fields: [F.tepki] }, { fields: [F.oyun, F.sure] }, { fields: [F.hedef] }, { type: 'result' });
    return list;
  }

  /* ---------- küçük yardımcılar ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var optVal = function (o) { return typeof o === 'string' ? o : o.v; };
  var optTxt = function (o) { return typeof o === 'string' ? o : o.t; };
  function answered(f) {
    var v = S.a[f.key];
    return f.kind === 'multi' ? !!(v && v.length) : v != null && v !== '';
  }

  var dlg, body, bar, count, back, next;

  function renderField(f) {
    var box = el('fieldset', 'q');
    box.appendChild(el('legend', 'q-label', f.label));
    if (f.hint) box.appendChild(el('p', 'q-hint', f.hint));
    var row = el('div', f.kind === 'scale' ? 'opts scale' : 'opts');
    var opts = f.kind === 'scale' ? [1, 2, 3, 4, 5] : f.opts;
    opts.forEach(function (o) {
      var v = f.kind === 'scale' ? o : optVal(o);
      var b = el('button', 'opt', f.kind === 'scale' ? String(o) : optTxt(o));
      b.type = 'button';
      var cur = S.a[f.key];
      var on = f.kind === 'multi' ? !!(cur && cur.indexOf(v) > -1) : cur === v;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.addEventListener('click', function () {
        if (f.kind === 'multi') {
          var arr = (S.a[f.key] || []).slice();
          var at = arr.indexOf(v);
          if (at > -1) arr.splice(at, 1);
          else { if (f.max && arr.length >= f.max) return; arr.push(v); }
          S.a[f.key] = arr;
        } else {
          S.a[f.key] = v;
        }
        Array.prototype.forEach.call(row.children, function (c, idx) {
          var cv = f.kind === 'scale' ? opts[idx] : optVal(opts[idx]);
          var sel = f.kind === 'multi' ? S.a[f.key].indexOf(cv) > -1 : S.a[f.key] === cv;
          c.setAttribute('aria-pressed', sel ? 'true' : 'false');
        });
        sync();
      });
      row.appendChild(b);
    });
    box.appendChild(row);
    if (f.kind === 'scale') {
      var ends = el('div', 'scale-ends');
      ends.appendChild(el('span', null, 'Az'));
      ends.appendChild(el('span', null, 'Çok'));
      box.appendChild(ends);
    }
    return box;
  }

  function trackCard(title, firstText, base) {
    var card = el('article', 'trk');
    card.appendChild(el('h4', null, title));
    var ol = el('ol');
    (base ? PLAY_LADDER : LADDER).forEach(function (st, n) {
      var li = el('li', n === 0 ? 'is-open' : 'is-locked');
      li.appendChild(el('b', null, String(n + 1)));
      var d = el('div');
      d.appendChild(el('strong', null, st[0]));
      d.appendChild(el('span', null, n === 0 ? firstText : st[1]));
      li.appendChild(d);
      if (n > 0) li.appendChild(el('i', 'lock', 'Kilitli'));
      ol.appendChild(li);
    });
    card.appendChild(ol);
    if (base) card.classList.add('is-base');
    return card;
  }

  function renderResult() {
    var chosen = S.a.alan || [];
    var wrap = el('div', 'res');
    wrap.appendChild(el('p', 'q-eyebrow', 'Sonuç'));
    var h = el('h3', 'q-title', 'Adımların hazır');
    h.tabIndex = -1;
    wrap.appendChild(h);
    wrap.appendChild(el('p', 'q-lead', S.a.yas + ' yaş · ' + chosen.length + ' konu alanı. Her konu kendi hızında ilerler; şimdilik her birinin ilk adımı açık.'));

    var flagged = chosen.some(function (k) {
      var picked = S.a['d_' + k] || [];
      return areaBy[k].items.some(function (it) { return it.flag && picked.indexOf(it.t) > -1; });
    });
    if (flagged) {
      var warn = el('div', 'res-warn');
      warn.appendChild(el('strong', null, 'Bir not'));
      warn.appendChild(el('p', null, 'Seçtiğin durumlardan biri için yalnızca yazılı bilgi yeterli olmayabilir. Çocuk hekimine ya da çocuk ruh sağlığı alanında çalışan bir uzmana danışmanı öneririz. Acil bir durumda 112’yi ara.'));
      wrap.appendChild(warn);
    }

    var mins = parseInt(S.a.sure, 10) || 5;
    wrap.appendChild(trackCard('Oyun vakti', 'Her gün ' + mins + ' dakika, telefonsuz, onun seçtiği oyun. Yönlendirme, soru sorma, düzeltme yok; yalnızca gördüğünü söyle: “Kuleyi çok yükseğe yaptın.”', true));
    chosen.forEach(function (k) { wrap.appendChild(trackCard(areaBy[k].t, areaBy[k].first)); });

    var gate = el('div', 'res-gate');
    gate.appendChild(el('strong', null, 'Adımlarını kaydet'));
    gate.appendChild(el('p', null, 'Adımlarını saklamak ve yoklamalarla ilerlemek için üye olman gerekecek. Üyelik aylık 250 TL olacak; şu an açık değil.'));
    var join = el('button', 'btn dark', 'Üye ol');
    join.type = 'button';
    join.addEventListener('click', function () {
      dlg.close();
      if (window.CP_openSignup) window.CP_openSignup('uye');
    });
    gate.appendChild(join);
    wrap.appendChild(gate);
    wrap.appendChild(el('p', 'res-note', 'Taslak sürüm: cevapların hiçbir yere gönderilmedi ve saklanmadı. Buradaki bilgiler genel bilgilendirme içindir; tanı ya da tedavi yerine geçmez.'));
    return wrap;
  }

  function render() {
    var list = steps();
    if (S.i > list.length - 1) S.i = list.length - 1;
    var st = list[S.i];
    body.textContent = '';
    body.scrollTop = 0;

    if (st.type === 'intro') {
      var intro = el('div', 'intro');
      intro.appendChild(el('p', 'q-eyebrow', 'Başlangıç formu'));
      var t = el('h3', 'q-title', 'Önce seni ve çocuğunu biraz tanıyalım');
      t.tabIndex = -1;
      intro.appendChild(t);
      intro.appendChild(el('p', 'q-lead', 'Yaklaşık üç dakika sürer. Sonunda, seçtiğin konular için adımlarını göreceksin.'));
      var ul = el('ul', 'intro-list');
      ['Çocuğunun adını, doğum tarihini ya da sağlık bilgisini sormuyoruz.', 'Bu taslak sürümde cevapların cihazından çıkmaz.', 'Buradaki bilgiler genel bilgilendirme içindir; tanı ya da tedavi yerine geçmez.'].forEach(function (x) { ul.appendChild(el('li', null, x)); });
      intro.appendChild(ul);
      body.appendChild(intro);
    } else if (st.type === 'result') {
      body.appendChild(renderResult());
    } else {
      if (st.title) {
        body.appendChild(el('p', 'q-eyebrow', 'Konu alanı'));
        var at = el('h3', 'q-title', st.title);
        at.tabIndex = -1;
        body.appendChild(at);
      }
      st.fields.forEach(function (f) { body.appendChild(renderField(f)); });
    }

    var total = list.length - 1;
    bar.style.width = Math.round((S.i / total) * 100) + '%';
    count.textContent = st.type === 'result' ? 'Tamamlandı' : (S.i + 1) + ' / ' + list.length;
    back.hidden = S.i === 0;
    next.hidden = st.type === 'result';
    next.textContent = st.type === 'intro' ? 'Başla' : (S.i === list.length - 2 ? 'Adımlarımı göster' : 'Devam');
    sync();
    var focusEl = body.querySelector('.q-title, .q-label');
    if (focusEl && focusEl.focus && focusEl.tabIndex === -1) focusEl.focus({ preventScroll: true });
  }

  function sync() {
    var st = steps()[S.i];
    next.disabled = !!(st.fields && !st.fields.every(answered));
  }

  function open() {
    render();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }

  document.addEventListener('DOMContentLoaded', function () {
    dlg = document.getElementById('form');
    if (!dlg) return;
    body = document.getElementById('wizBody');
    bar = document.getElementById('wizBar');
    count = document.getElementById('wizCount');
    back = document.getElementById('wizBack');
    next = document.getElementById('wizNext');
    Array.prototype.forEach.call(document.querySelectorAll('[data-open="form"]'), function (b) { b.addEventListener('click', open); });
    dlg.querySelector('[data-close]').addEventListener('click', function () { dlg.close(); });
    back.addEventListener('click', function () { if (S.i > 0) { S.i--; render(); } });
    next.addEventListener('click', function () { if (!next.disabled) { S.i++; render(); } });
  });
})();
