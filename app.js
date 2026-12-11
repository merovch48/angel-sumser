(() => {
  const S = window.SITE;
  // ganti angka ini setiap kali foto diganti dengan nama file yang sama, supaya browser mengambil ulang
  const V = '20261027a';
  S.products.forEach((p) => (p.images = p.images.map((s) => s + '?v=' + V)));
  const $ = (s, r = document) => r.querySelector(s);
  const wa = (msg) => `https://wa.me/${S.wa}?text=${encodeURIComponent(msg)}`;
  const ic = (id) => `<svg class="ic" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const pad = (n) => String(n).padStart(2, '0');

  // GANTI: waktu tempuh dari web marketing
  const SURROUND = [
    ['Pendidikan', [['Prasetiya Mulya University', 7], ['Atma Jaya University', 10], ['Binus University', 10], ['Al-Azhar BSD School', 10], ['Pelita Harapan University', 10]]],
    ['Kesehatan', [['Mitra Keluarga Hospital', 5], ['Eka Hospital', 10], ['Columbia Asia BSD', 10], ['Mayapada Hospital', 15], ['RS Hermina Serpong', 15]]],
    ['Belanja & Rekreasi', [['Ocean Park BSD', 10], ['Living World', 10], ['The Breeze BSD', 10], ['Teras Kota', 10], ['Taman Kota', 10]]],
  ];
  const TABS = [['rumah', 'Rumah'], ['apartemen', 'Apartemen'], ['ruko', 'Komersial']];

  // WhatsApp
  document.querySelectorAll('.wa').forEach((a) => (a.href = wa(a.dataset.msg || 'Halo Angel')));
  const pretty = '+' + S.wa.replace(/^(\d{2})(\d{3})(\d{4})(\d+)$/, '$1 $2-$3-$4');
  const ft = $('#foot-tel'); ft.textContent = pretty; ft.href = 'tel:+' + S.wa;

  const cic = S.products.filter((p) => p.tab === 'rumah' && p.price.kind === 'cicilan').map((p) => parseFloat(p.price.amount));
  $('#stat-min').textContent = `Rp ${Math.min(...cic)} Juta`;
  $('#n-units').textContent = S.products.length;

  // tab generik (panah keyboard)
  function tabKeys(el, sel, onPick) {
    el.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      const b = [...el.querySelectorAll(sel)], i = b.findIndex((x) => x.getAttribute('aria-selected') === 'true');
      const n = b[(i + d + b.length) % b.length];
      e.preventDefault(); onPick(n); n.focus();
    });
  }
  function swap(img, src, alt) {
    if (img.getAttribute('src') === src) { img.alt = alt; return; }
    img.classList.add('swap');
    setTimeout(() => { img.src = src; img.alt = alt; img.classList.remove('swap'); }, 160);
  }

  // 04 produk
  const money = (p) => p.price.kind === 'cicilan' ? `Rp ${p.price.amount}<i>/bulan</i><sup class="ast">*</sup>` : `Rp ${p.price.amount}`;
  const specs = (p) => [
    p.lt && ['land', 'Luas tanah', p.lt], p.lb && ['house', 'Luas bangunan', p.lb],
    p.lantai && ['floors', 'Lantai', p.lantai], p.kt && ['bed', 'Kamar tidur', p.kt], p.km && ['bath', 'Kamar mandi', p.km],
  ].filter(Boolean);
  let tab = TABS[0][0], list = [], cur = null;

  const tabsEl = $('#tabs');
  tabsEl.innerHTML = TABS.map(([k, l], i) => `<button role="tab" data-k="${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span>${pad(i + 1)}</span>${l}</button>`).join('');
  const pickTab = (b) => { tab = b.dataset.k; renderTab(); };
  tabsEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pickTab(b); });
  tabKeys(tabsEl, 'button', pickTab);

  // HP: semua unit di kategori tampil berurutan ke bawah (tanpa filter unit, tanpa panah)
  function mobileList() {
    $('#mlist').innerHTML = list.map((p) => {
      const gal = p.images.length
        ? '<div class="mgal">' + p.images.map((s, i) => '<img src="' + s + '" alt="' + p.name + ', foto ' + (i + 1) + '" loading="lazy" width="1024" height="585">').join('') + '</div>'
        : '<div class="mph">Foto menyusul</div>';
      const sp = specs(p).map(([i, l, v]) => '<li>' + ic(i) + '<div><small>' + l + '</small><b>' + v + '</b></div></li>').join('');
      const msg = 'Halo Angel, saya ingin minta detail harga, brosur, dan simulasi cicilan untuk ' + p.name + '.';
      return '<article class="mitem">' + gal + '<span class="kicker">' + p.cluster + '</span><h3>' + p.name + '</h3><div class="promos">' + p.promo.map((x) => '<span>' + x + '</span>').join('') + '</div><ul class="specs">' + sp + '</ul><div class="price"><small>Start From</small><b>' + money(p) + '</b></div><p class="pnote">*Harga cicilan merupakan estimasi dan dapat berbeda dengan harga resmi yang berlaku. Ketentuan mengikuti kebijakan pengembang.</p><a class="btn btn-wa" href="' + wa(msg) + '"><svg class="ic f" aria-hidden="true"><use href="#i-wa"/></svg>Tanya Unit Ini</a></article>';
    }).join('');
  }

  function renderTab() {
    tabsEl.querySelectorAll('button').forEach((b) => { const on = b.dataset.k === tab; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    // urut dari termurah; unit berharga total (M) di akhir karena tidak sebanding dengan cicilan per bulan
    const rank = (p) => (p.price.kind === 'cicilan' ? 0 : 1e6) + parseFloat(p.price.amount);
    list = S.products.filter((p) => p.tab === tab).sort((x, y) => rank(x) - rank(y));
    $('#strip').innerHTML = list.map((p, i) => `<li><button data-id="${p.id}" aria-pressed="false"><b>${pad(i + 1)}</b>${p.name.replace(/^Ruko /, '')}</button></li>`).join('');
    $('#strip').style.setProperty('--rows', Math.ceil(list.length / 2));
    $('#ulabel').textContent = `${list.length} unit`;
    $('#strip').classList.toggle('one', list.length <= 8);
    mobileList();
    show(list[0]);
  }
  $('#strip').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show(list.find((p) => p.id === b.dataset.id)); });
  const step = (d) => show(list[(list.indexOf(cur) + d + list.length) % list.length]);
  $('#prev').onclick = () => step(-1);
  $('#next').onclick = () => step(1);

  function show(p) {
    cur = p;
    $('#strip').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === p.id));
    $('#p-cl').textContent = p.cluster;
    $('#p-name').textContent = p.name;
    $('#p-promo').innerHTML = p.promo.map((x) => `<span>${x}</span>`).join('');
    $('#p-specs').innerHTML = specs(p).map(([i, l, v]) => `<li>${ic(i)}<div><small>${l}</small><b>${v}</b></div></li>`).join('');
    $('#p-price').innerHTML = money(p);
    $('#p-wa').href = wa(`Halo Angel, saya ingin minta detail harga, brosur, dan simulasi cicilan untuk ${p.name}.`);
    $('#pgr').textContent = `${pad(list.indexOf(p) + 1)} / ${pad(list.length)}`;
    $('#dots').innerHTML = p.images.length > 1 ? p.images.map((_, i) => `<button data-i="${i}" aria-label="Foto ${i + 1} dari ${p.images.length}"><i></i></button>`).join('') : '';
    const has = p.images.length > 0;
    $('#stage-img').hidden = !has; $('#ph').hidden = has; $('#ph-name').textContent = p.name;
    if (has) pic(0);
  }
  $('#stage-img').addEventListener('load', (e) => { const im = e.target; if (im.naturalHeight) $('.stage').style.setProperty('--ar', (im.naturalWidth / im.naturalHeight).toFixed(3)); });
  function pic(i) {
    swap($('#stage-img'), cur.images[i], `${cur.name}, foto ${i + 1}`);
    $('#dots').querySelectorAll('button').forEach((b) => b.setAttribute('aria-current', +b.dataset.i === i));
  }
  $('#dots').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pic(+b.dataset.i); });
  renderTab();

  // 03 fasilitas
  let fi = 0;
  const F = S.facilities;
  $('#f-thumbs').innerHTML = F.map((f, i) => `<button data-i="${i}" aria-label="${f.label}" aria-pressed="false"><img src="${f.thumb}" alt="" loading="lazy" width="480" height="320"><b>${pad(i + 1)}</b></button>`).join('');
  $('#f-thumbs').style.gridTemplateColumns = `repeat(${F.length}, 1fr)`;
  function fac(i) {
    fi = (i + F.length) % F.length;
    swap($('#f-img'), F[fi].img, F[fi].label);
    $('#f-cap').textContent = F[fi].label;
    $('#f-no').textContent = `${pad(fi + 1)} / ${pad(F.length)}`;
    $('#f-count').textContent = `${pad(fi + 1)} / ${pad(F.length)}`;
    $('#f-thumbs').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.i === fi));
  }
  $('#f-prev').onclick = () => fac(fi - 1);
  $('#f-next').onclick = () => fac(fi + 1);
  $('#f-thumbs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) fac(+b.dataset.i); });
  fac(0);

  // 05 sekitar
  const cats = $('#cats');
  cats.innerHTML = SURROUND.map(([t, rows], i) => `<div><button role="tab" data-i="${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><b>${pad(i + 1)}</b>${t}</button><ul class="dist" role="tabpanel" ${i ? 'hidden' : ''}>${rows.map(([n, m]) => `<li><span>${n}</span><b>${m} menit</b></li>`).join('')}</ul></div>`).join('');
  const pickCat = (b) => {
    const ci = +b.dataset.i;
    cats.querySelectorAll('button').forEach((x) => { const on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
    cats.querySelectorAll('.dist').forEach((u, i) => (u.hidden = i !== ci));
  };
  cats.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pickCat(b); });
  tabKeys(cats, 'button', pickCat);
  const L = S.landmarks;
  $('#lm').innerHTML = L.map((l, i) => `<li><button data-i="${i}" aria-pressed="false"><img src="${l.thumb}" alt="" loading="lazy" width="480" height="320"><span>${l.label}</span></button></li>`).join('');
  let li = 0;
  function lm(i) {
    li = (i + L.length) % L.length;
    i = li;
    swap($('#lm-img'), L[i].img, L[i].label);
    $('#lm-cap').textContent = L[i].label;
    $('#lm').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.i === i));
  }
  $('#lm').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) lm(+b.dataset.i); });
  $('#lm-prev').onclick = () => lm(li - 1);
  $('#lm-next').onclick = () => lm(li + 1);
  lm(0);

  // nav: solid setelah hero lewat (IntersectionObserver, tanpa scroll listener)
  const nav = $('#nav'), menu = $('#menu'), burger = $('#burger');
  new IntersectionObserver(([e]) => nav.classList.toggle('scrolled', !e.isIntersecting), { rootMargin: '-76px 0px 0px 0px' }).observe($('#hero'));
  const close = () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); };
  burger.addEventListener('click', () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); if (o) nav.classList.add('scrolled'); });
  menu.addEventListener('click', (e) => { if (e.target.tagName === 'A') close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { close(); burger.focus(); } });

  // reveal sekali
  const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: 0.12 });
  document.querySelectorAll('.rv').forEach((el) => io.observe(el));
})();
