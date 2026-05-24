// ============================================================
//  tracking-app.js — Vue App untuk Halaman Tracking DO
//  STSI4209 Tugas Praktik 2
//
//  Catatan: Halaman ini adalah REBUILD dari halaman Tracking
//  Pengiriman di Tugas Praktik 1 (vanilla JS) menggunakan
//  Vue.js. Perbandingan pendekatan:
//
//  Tugas 1 (Vanilla JS):
//  - Pencarian DO: getElementById + innerHTML manual
//  - Progress bar: setTimeout + style.width langsung ke DOM
//  - Timeline: Array.map().join() → innerHTML
//  - Status badge: if/else → className manual
//
//  Tugas 2 (Vue.js):
//  - Pencarian DO: v-model + computed (doTampil) — reaktif
//  - Progress bar: computed (progressPengiriman) + :style binding
//  - Timeline: v-for directive — deklaratif
//  - Status badge: v-if/v-else-if/v-else — conditional rendering
//  - Tambah DO baru: v-model form + $set() untuk reaktivitas objek
//  - Watcher memantau perubahan paket & jumlah DO secara otomatis
// ============================================================

var trackingApp = new Vue({
  el: '#tracking-app',

  // ── DATA ────────────────────────────────────────────────
  data: {
    // Master data dari dataBahanAjar.js
    paketList:      paketList,
    pengirimanList: pengirimanList,
    upbjjList:      upbjjList,

    // ── DATA TRACKING (Object) ─────────────────────────
    tracking: JSON.parse(JSON.stringify(trackingAwal)),

    // ── PENCARIAN DO ───────────────────────────────────
    searchDO: '',
    doDetail: null,    // DO yang sedang ditampilkan detail-nya

    // ── MODAL TAMBAH DO ────────────────────────────────
    showModalTambah: false,
    formDO: {
      nim: '', nama: '', jenisPengiriman: '', paketKode: '', tanggalKirim: ''
    },
    errorsDO: {},
    paketDipilihDetail: null,  // detail paket setelah memilih dari select

    // ── NOTIFIKASI ─────────────────────────────────────
    notif: null,
    notifTimer: null,

    // ── WATCHER LOG ────────────────────────────────────
    watcherLog: []
  },

  // ── COMPUTED ────────────────────────────────────────────
  computed: {
    // Semua DO sebagai array terurut terbaru dulu
    doList() {
      return Object.keys(this.tracking)
        .sort((a, b) => b.localeCompare(a))
        .map(k => ({ noDO: k, ...this.tracking[k] }));
    },

    // DO hasil filter pencarian
    doTampil() {
      const q = this.searchDO.trim().toLowerCase();
      if (!q) return this.doList;
      return this.doList.filter(d =>
        d.noDO.toLowerCase().includes(q) ||
        d.nim.toLowerCase().includes(q)  ||
        d.nama.toLowerCase().includes(q)
      );
    },

    // Generate nomor DO berikutnya
    nomorDOBaru() {
      const tahun = new Date().getFullYear();
      const existing = Object.keys(this.tracking)
        .filter(k => k.startsWith('DO' + tahun + '-'))
        .map(k => parseInt(k.split('-')[1]) || 0);
      const max = existing.length ? Math.max(...existing) : 0;
      const seq = String(max + 1).padStart(4, '0');
      return `DO${tahun}-${seq}`;
    },

    // Progress pengiriman per DO (persen) — fitur carry-over dari Tugas 1
    progressPengiriman() {
      const result = {};
      Object.keys(this.tracking).forEach(noDO => {
        const d = this.tracking[noDO];
        const pct = Math.min(Math.round((d.perjalanan.length / 6) * 100), 100);
        result[noDO] = pct;
      });
      return result;
    },

    // Total harga dari paket terpilih
    totalHargaDO() {
      if (!this.formDO.paketKode) return 0;
      const p = this.paketList.find(x => x.kode === this.formDO.paketKode);
      return p ? p.harga : 0;
    },

    // Detail paket yang dipilih (untuk preview isi paket di bawah select)
    detailPaketDipilih() {
      if (!this.formDO.paketKode) return null;
      return this.paketList.find(x => x.kode === this.formDO.paketKode) || null;
    }
  },

  // ── WATCHERS ────────────────────────────────────────────
  watch: {
    // Watcher 1: Reset detail paket saat pilihan berubah
    'formDO.paketKode'(newVal, oldVal) {
      const msg = newVal
        ? `Paket dipilih berubah dari "${oldVal || '-'}" ke "${newVal}". Menampilkan detail isi paket.`
        : 'Pilihan paket dikosongkan.';
      this._logWatcher('formDO.paketKode', msg);
    },

    // Watcher 2: Pantau jumlah total DO yang ada
    doList(newVal, oldVal) {
      if (newVal.length !== oldVal.length) {
        this._logWatcher('doList', `Jumlah DO berubah: ${oldVal.length} → ${newVal.length} entry`);
      }
    },

    // Watcher 3: Reset form ketika modal ditutup
    showModalTambah(val) {
      if (!val) {
        this._logWatcher('showModalTambah', 'Modal ditutup — form DO direset.');
      }
    }
  },

  // ── METHODS ─────────────────────────────────────────────
  methods: {
    // ── FORMAT ───────────────────────────────────────────
    formatHarga(n) {
      return 'Rp ' + Number(n).toLocaleString('id-ID');
    },

    namaJenisPengiriman(kode) {
      const p = this.pengirimanList.find(x => x.kode === kode);
      return p ? p.nama : kode;
    },

    namaPaket(kode) {
      const p = this.paketList.find(x => x.kode === kode);
      return p ? p.nama : kode;
    },

    // ── STATUS BADGE ─────────────────────────────────────
    statusKelas(status) {
      if (status === 'Terkirim')          return 'badge badge-success';
      if (status === 'Dalam Perjalanan')  return 'badge badge-warning';
      if (status === 'Dikembalikan')      return 'badge badge-danger';
      return 'badge badge-info';
    },

    // ── DETAIL DO ────────────────────────────────────────
    lihatDetail(noDO) {
      this.doDetail = this.doDetail === noDO ? null : noDO;
    },

    // ── MODAL TAMBAH DO ──────────────────────────────────
    bukaModalTambah() {
      const today = new Date().toISOString().split('T')[0];
      this.formDO = { nim:'', nama:'', jenisPengiriman:'', paketKode:'', tanggalKirim: today };
      this.errorsDO = {};
      this.showModalTambah = true;
    },
    tutupModalTambah() { this.showModalTambah = false; },

    validasiDO() {
      const e = {};
      if (!this.formDO.nim.trim())            e.nim            = 'NIM wajib diisi.';
      else if (!/^\d{9}$/.test(this.formDO.nim.trim())) e.nim = 'NIM harus 9 digit angka.';
      if (!this.formDO.nama.trim())           e.nama           = 'Nama wajib diisi.';
      if (!this.formDO.jenisPengiriman)       e.jenisPengiriman= 'Pilih jenis pengiriman.';
      if (!this.formDO.paketKode)             e.paketKode      = 'Pilih paket bahan ajar.';
      if (!this.formDO.tanggalKirim)          e.tanggalKirim   = 'Tanggal kirim wajib diisi.';
      this.errorsDO = e;
      return Object.keys(e).length === 0;
    },

    simpanDO() {
      if (!this.validasiDO()) return;

      const noDO = this.nomorDOBaru;
      const paket = this.paketList.find(p => p.kode === this.formDO.paketKode);
      const tanggalWaktu = this.formDO.tanggalKirim + ' ' +
        new Date().toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit', second:'2-digit' });

      const entryBaru = {
        nim: this.formDO.nim.trim(),
        nama: this.formDO.nama.trim(),
        status: 'Dalam Perjalanan',
        ekspedisi: 'JNE',
        jenisPengiriman: this.formDO.jenisPengiriman,
        tanggalKirim: this.formDO.tanggalKirim,
        paket: this.formDO.paketKode,
        total: paket ? paket.harga : 0,
        perjalanan: [
          { waktu: tanggalWaktu, keterangan: `Penerimaan DO ${noDO} di Loket` }
        ]
      };

      // Tambahkan ke objek tracking secara reaktif
      this.$set(this.tracking, noDO, entryBaru);

      this.tutupModalTambah();
      this.tampilNotif('success', `✅ DO ${noDO} atas nama "${entryBaru.nama}" berhasil dibuat!`);
      // Otomatis expand detail DO baru
      this.doDetail = noDO;
    },

    // ── NOTIFIKASI ───────────────────────────────────────
    tampilNotif(tipe, pesan) {
      if (this.notifTimer) clearTimeout(this.notifTimer);
      this.notif = { tipe, pesan };
      this.notifTimer = setTimeout(() => { this.notif = null; }, 3500);
    },
    tutupNotif() { this.notif = null; },

    // ── WATCHER LOG ──────────────────────────────────────
    _logWatcher(nama, pesan) {
      this.watcherLog.unshift({ nama, pesan, waktu: new Date().toLocaleTimeString('id-ID') });
      if (this.watcherLog.length > 10) this.watcherLog.pop();
    }
  }
});
