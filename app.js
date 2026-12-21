const $ = (s) => document.querySelector(s);
const KAT = { biasa: 'Biasa', noda: 'Noda', rawan_luntur: 'Rawan luntur' };
const ST = { diterima: 'Diterima', dicuci: 'Dicuci', diseterika: 'Diseterika', siap: 'Siap', diambil: 'Diambil', batal: 'Batal' };
// Tampilan saja; server tetap memeriksa alur status.
const NEXT = { diterima: ['dicuci', 'batal'], dicuci: ['diseterika', 'batal'], diseterika: ['siap', 'batal'], siap: ['diambil'], diambil: [], batal: [] };
const WARNA = ['#2aa7c9', '#ff9f6b', '#7c6fd6', '#2a9d6f', '#e0779b', '#d9a13b'];

// Pembuat elemen DOM. Teks selalu dimasukkan sebagai textContent (aman dari XSS).
function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null) continue;
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c != null) n.append(c);
  return n;
}

// Lingkaran berisi inisial nama (pengganti foto pelanggan).
function avatar(nama, id = 0) {
  const inisial = nama.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return el('span', { class: 'avatar', style: `background:${WARNA[id % WARNA.length]}` }, inisial);
}

function toast(text, ok = true) {
  const t = $('#toast');
  t.textContent = text;
  t.className = 'toast ' + (ok ? '' : 'bad');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.add('hidden'), 2800);
}

function msg(sel, text, ok = true) {
  const m = $(sel);
  m.textContent = text;
  m.className = 'msg ' + (ok ? '' : 'bad');
}

async function api(path, method = 'GET', body = null) {
  const opt = { method, credentials: 'same-origin', headers: {} };
  if (body) {
    opt.headers['Content-Type'] = 'application/json';
    opt.body = JSON.stringify(body);
  }
  const res = await fetch('api/' + path, opt);
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !path.startsWith('login')) {
    showLogin();
    throw new Error('Sesi berakhir, silakan masuk lagi');
  }
  if (!res.ok || data.ok === false) throw new Error(data.error || 'Gagal menghubungi server');
  return data;
}

function showLogin() {
  $('#login').classList.remove('hidden');
  $('#app').classList.add('hidden');
}

function showApp() {
  $('#login').classList.add('hidden');
  $('#app').classList.remove('hidden');
  loadQueue().catch((e) => toast(e.message, false));
  fillCustSelect('').catch((e) => toast(e.message, false));
}

// ---- Masuk & keluar ----
$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  try {
    await api('login.php', 'POST', { username: f.get('username'), password: f.get('password') });
    e.target.reset();
    msg('#loginMsg', '');
    showApp();
  } catch (err) {
    msg('#loginMsg', err.message, false);
  }
});

$('#logoutBtn').addEventListener('click', async () => {
  await api('logout.php', 'POST').catch(() => {});
  showLogin();
});

// ---- Tab ----
document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x === b));
  document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('hidden', p.id !== 'tab-' + b.dataset.tab));
  if (b.dataset.tab === 'pelanggan') searchCustomers('').catch((e) => toast(e.message, false));
}));

// ---- Pesanan: pilih pelanggan ----
let custTimer;
$('#custSearch').addEventListener('input', (e) => {
  clearTimeout(custTimer);
  custTimer = setTimeout(() => fillCustSelect(e.target.value.trim()).catch((err) => toast(err.message, false)), 250);
});

async function fillCustSelect(q) {
  const { customers } = await api('customers.php?q=' + encodeURIComponent(q));
  $('#custSelect').replaceChildren(
    ...customers.map((c) => el('option', { value: c.id }, `${c.nama} · ${c.no_hp}`))
  );
}

// ---- Pesanan: analisis AI (hasil hanya saran, petugas memeriksa dulu) ----
$('#aiBtn').addEventListener('click', async () => {
  const f = $('#orderForm');
  const catatan = f.catatan.value.trim();
  if (!catatan) return msg('#aiMsg', 'Isi catatan pelanggan dulu.', false);

  $('#aiBtn').disabled = true;
  msg('#aiMsg', 'AI sedang membaca catatan…');
  try {
    const r = await api('ai_categorize.php', 'POST', { catatan });
    f.kategori.value = r.kategori;
    f.saran_penanganan.value = r.saran;
    msg('#aiMsg', 'Hasil AI sudah diisi. Periksa dulu sebelum menyimpan.');
  } catch (err) {
    msg('#aiMsg', err.message, false);
  } finally {
    $('#aiBtn').disabled = false;
  }
});

// ---- Pesanan: simpan ----
$('#orderForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  try {
    await api('orders.php', 'POST', {
      customer_id: Number(f.customer_id.value),
      berat_kg: Number(f.berat_kg.value),
      paket: f.paket.value,
      catatan: f.catatan.value.trim(),
      kategori: f.kategori.value,
      saran_penanganan: f.saran_penanganan.value.trim(),
    });
    f.reset();
    msg('#aiMsg', '');
    toast('Pesanan tersimpan');
    loadQueue();
  } catch (err) {
    toast(err.message, false);
  }
});

// ---- Antrean kerja ----
async function loadQueue() {
  const { orders } = await api('orders.php');
  const box = $('#queue');
  if (!orders.length) {
    box.replaceChildren(el('div', { class: 'empty' },
      el('img', { src: 'assets/basket.svg', alt: 'Keranjang cucian kosong' }),
      el('p', { class: 'muted' }, 'Belum ada cucian yang perlu dikerjakan.')));
    return;
  }
  box.replaceChildren(...orders.map(orderCard));
}

function orderCard(o) {
  const katSel = el('select', {
    onchange: async (e) => {
      try {
        await api('order_update.php', 'POST', { id: o.id, kategori: e.target.value });
        toast('Kategori diubah');
      } catch (err) { toast(err.message, false); }
    },
  }, ...Object.entries(KAT).map(([v, l]) => el('option', { value: v }, l)));
  katSel.value = o.kategori;

  return el('article', { class: 'order ' + (o.paket === 'kilat' ? 'kilat' : '') },
    el('header', { class: 'order-head' },
      avatar(o.nama, o.id),
      el('strong', {}, o.nama),
      el('span', { class: 'badge ' + o.status }, ST[o.status])),
    el('p', { class: 'small muted' },
      `${o.no_hp} · ${Number(o.berat_kg)} kg · ${o.paket === 'kilat' ? 'Kilat ⚡' : 'Reguler'}`),
    o.catatan ? el('p', { class: 'note' }, o.catatan) : null,
    o.saran_penanganan ? el('p', { class: 'small' }, '💡 ' + o.saran_penanganan) : null,
    el('div', { class: 'row actions' },
      katSel,
      ...(NEXT[o.status] || []).map((s) => el('button', {
        class: 'btn small ' + (s === 'batal' ? 'danger' : 'primary'),
        onclick: () => setStatus(o.id, s),
      }, ST[s])))
  );
}

async function setStatus(id, status) {
  try {
    await api('order_update.php', 'POST', { id, status });
    toast('Status: ' + ST[status]);
    loadQueue();
  } catch (err) { toast(err.message, false); }
}

// ---- Pelanggan ----
$('#custForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  try {
    await api('customers.php', 'POST', {
      nama: f.nama.value.trim(),
      no_hp: f.no_hp.value,
      alamat: f.alamat.value.trim(),
    });
    f.reset();
    msg('#custMsg', 'Pelanggan tersimpan');
    toast('Pelanggan tersimpan');
    fillCustSelect('');
    searchCustomers('');
  } catch (err) {
    msg('#custMsg', err.message, false);
  }
});

let searchTimer;
$('#custSearch2').addEventListener('input', (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => searchCustomers(e.target.value.trim()).catch((err) => toast(err.message, false)), 250);
});

async function searchCustomers(q) {
  const { customers } = await api('customers.php?q=' + encodeURIComponent(q));
  const box = $('#custList');
  if (!customers.length) {
    box.replaceChildren(el('p', { class: 'muted small' }, 'Tidak ada pelanggan yang cocok.'));
    return;
  }
  box.replaceChildren(...customers.map((c) => el('button', {
    class: 'list-item cust-row',
    onclick: () => showHistory(c.id),
  },
    avatar(c.nama, c.id),
    el('div', { class: 'cust-info' },
      el('strong', {}, c.nama),
      el('span', { class: 'small muted' }, ' · ' + c.no_hp),
      el('div', { class: 'small muted' }, c.alamat)))));
}

async function showHistory(id) {
  try {
    const { customer: c, orders } = await api('customer_history.php?id=' + id);
    $('#histCard').classList.remove('hidden');
    $('#histTitle').textContent = 'Riwayat: ' + c.nama;
    $('#histInfo').textContent = `${c.no_hp} · ${c.alamat}`;
    $('#histBody').replaceChildren(...(orders.length
      ? orders.map((o) => el('tr', {},
          el('td', {}, o.created_at),
          el('td', {}, o.paket === 'kilat' ? 'Kilat' : 'Reguler'),
          el('td', {}, Number(o.berat_kg) + ' kg'),
          el('td', {}, KAT[o.kategori]),
          el('td', {}, ST[o.status])))
      : [el('tr', {}, el('td', { colspan: '5', class: 'muted' }, 'Belum pernah memesan'))]));
  } catch (err) { toast(err.message, false); }
}

// ---- Start ----
(async () => {
  try {
    await api('orders.php');
    showApp();
  } catch {
    showLogin();
  }
})();
