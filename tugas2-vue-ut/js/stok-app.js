// ============================================================
//  stok-app.js — Vue App untuk Halaman Stok Bahan Ajar
//  STSI4209 Tugas Praktik 2
//
//  Catatan: Halaman ini merupakan pengembangan lanjutan dari
//  Tugas Praktik 1. Pada Tugas 1, halaman Stok Bahan Ajar
//  dibangun menggunakan vanilla JavaScript (manipulasi DOM
//  manual, innerHTML, addEventListener). Pada Tugas 2 ini,
//  seluruh logika direfactor menggunakan Vue.js sebagai
//  framework, sehingga:
//  - Data binding dilakukan via v-model & v-bind (reaktif)
//  - Rendering list menggunakan v-for (bukan innerHTML loop)
//  - Filter & sort dihitung via computed property (cached)
//  - Perubahan data dipantau via watchers
// ============================================================

var stokApp = new Vue({
  el: '#stok-app',

  // ── DATA ────────────────────────────────────────────────
  data: {
    // Master data dari dataBahanAjar.js
    upbjjList: upbjjList,
    kategoriList: kategoriList,
    stok: JSON.parse(JSON.stringify(stokAwal)), // deep copy

    // ── FILTER & SORT ──────────────────────────────────
    filterUpbjj: '',
    filterKategori: '',
    filterReorder: false, // hanya tampil stok < safety atau = 0
    sortKey: '',          // 'judul' | 'qty' | 'harga'
    sortAsc: true,

    // ── MODAL TAMBAH ───────────────────────────────────
    showModalTambah: false,
    formBaru: {
      kode: '', judul: '', kategori: '', upbjj: '',
      lokasiRak: '', harga: '', qty: '', safety: '', catatanHTML: ''
    },
    errorsBaru: {},

    // ── MODAL EDIT ─────────────────────────────────────
    showModalEdit: false,
    indexEdit: null,
    formEdit: {},
    errorsEdit: {},

    // ── NOTIFIKASI ─────────────────────────────────────
    notif: null,          // { tipe, pesan }
    notifTimer: null,

    // ── WATCHER LOG (demonstrasi watcher) ─────────────
    watcherLog: []
  },

  // ── COMPUTED ────────────────────────────────────────────
  computed: {
    // Daftar kategori berdasarkan upbjj yang dipilih (dependent option)
    kategoriTersedia() {
      if (!this.filterUpbjj) return [];
      const set = new Set(
        this.stok
          .filter(s => s.upbjj === this.filterUpbjj)
          .map(s => s.kategori)
      );
      return [...set];
    },

    // Data yang sudah difilter & disort — menggunakan computed (tidak recompute jika data tidak berubah)
    stokTampil() {
      let list = this.stok.slice();

      // Filter: UT-daerah
      if (this.filterUpbjj) {
        list = list.filter(s => s.upbjj === this.filterUpbjj);
      }
      // Filter: kategori (hanya aktif jika upbjj dipilih)
      if (this.filterUpbjj && this.filterKategori) {
        list = list.filter(s => s.kategori === this.filterKategori);
      }
      // Filter: reorder (qty < safety ATAU qty = 0)
      if (this.filterReorder) {
        list = list.filter(s => s.qty < s.safety || s.qty === 0);
      }
      // Sort
      if (this.sortKey) {
        list.sort((a, b) => {
          let va = a[this.sortKey];
          let vb = b[this.sortKey];
          if (typeof va === 'string') {
            return this.sortAsc
              ? va.localeCompare(vb)
              : vb.localeCompare(va);
          }
          return this.sortAsc ? va - vb : vb - va;
        });
      }
      return list;
    },

    // Statistik ringkas
    totalStok()     { return this.stok.length; },
    totalAman()     { return this.stok.filter(s => s.qty >= s.safety && s.qty > 0).length; },
    totalMenipis()  { return this.stok.filter(s => s.qty < s.safety && s.qty > 0).length; },
    totalKosong()   { return this.stok.filter(s => s.qty === 0).length; },
    totalReorder()  { return this.stok.filter(s => s.qty < s.safety || s.qty === 0).length; }
  },

  // ── WATCHERS ────────────────────────────────────────────
  watch: {
    // Watcher 1: Reset filterKategori ketika filterUpbjj berubah
    filterUpbjj(newVal, oldVal) {
      this.filterKategori = '';
      const msg = newVal
        ? `Filter UT-Daerah berubah: "${oldVal || 'Semua'}" → "${newVal}". Kategori direset.`
        : `Filter UT-Daerah direset ke Semua.`;
      this._logWatcher('filterUpbjj', msg);
    },

    // Watcher 2: Pantau perubahan jumlah stok yang perlu reorder
    totalReorder(newVal, oldVal) {
      if (newVal !== oldVal) {
        const msg = `Jumlah item perlu reorder berubah: ${oldVal} → ${newVal}`;
        this._logWatcher('totalReorder', msg);
        if (newVal > oldVal) {
          this.tampilNotif('warning', `⚠️ Ada ${newVal} item yang perlu segera direorder!`);
        }
      }
    },

    // Watcher 3: Pantau perubahan data stok (deep watcher)
    stok: {
      deep: true,
      handler(newVal) {
        this._logWatcher('stok', `Data stok diperbarui. Total item: ${newVal.length}`);
      }
    }
  },

  // ── METHODS ─────────────────────────────────────────────
  methods: {
    // ── STATUS STOK ──────────────────────────────────────
    getStatus(item) {
      if (item.qty === 0)              return 'kosong';
      if (item.qty < item.safety)      return 'menipis';
      return 'aman';
    },

    // ── SORTING ──────────────────────────────────────────
    setSort(key) {
      if (this.sortKey === key) {
        this.sortAsc = !this.sortAsc;
      } else {
        this.sortKey = key;
        this.sortAsc = true;
      }
    },

    sortIcon(key) {
      if (this.sortKey !== key) return '↕';
      return this.sortAsc ? '↑' : '↓';
    },

    // ── RESET FILTER ─────────────────────────────────────
    resetFilter() {
      this.filterUpbjj   = '';
      this.filterKategori = '';
      this.filterReorder  = false;
      this.sortKey        = '';
      this.sortAsc        = true;
    },

    // ── FORMAT HARGA ─────────────────────────────────────
    formatHarga(n) {
      return 'Rp ' + Number(n).toLocaleString('id-ID');
    },

    // ── MODAL TAMBAH ─────────────────────────────────────
    bukaModalTambah() {
      this.formBaru = { kode:'', judul:'', kategori:'', upbjj:'', lokasiRak:'', harga:'', qty:'', safety:'', catatanHTML:'' };
      this.errorsBaru = {};
      this.showModalTambah = true;
    },
    tutupModalTambah() { this.showModalTambah = false; },

    validasiBaru() {
      const e = {};
      if (!this.formBaru.kode.trim())    e.kode    = 'Kode MK wajib diisi.';
      else if (this.stok.some(s => s.kode === this.formBaru.kode.trim()))
                                         e.kode    = 'Kode MK sudah ada!';
      if (!this.formBaru.judul.trim())   e.judul   = 'Judul wajib diisi.';
      if (!this.formBaru.kategori)       e.kategori= 'Pilih kategori.';
      if (!this.formBaru.upbjj)          e.upbjj   = 'Pilih UT-Daerah.';
      if (!this.formBaru.lokasiRak.trim()) e.lokasiRak = 'Lokasi rak wajib diisi.';
      const harga = Number(this.formBaru.harga);
      if (!this.formBaru.harga || isNaN(harga) || harga <= 0) e.harga = 'Harga harus angka positif.';
      const qty = Number(this.formBaru.qty);
      if (this.formBaru.qty === '' || isNaN(qty) || qty < 0)  e.qty   = 'Qty harus angka ≥ 0.';
      const safety = Number(this.formBaru.safety);
      if (this.formBaru.safety === '' || isNaN(safety) || safety < 0) e.safety = 'Safety stok harus angka ≥ 0.';
      this.errorsBaru = e;
      return Object.keys(e).length === 0;
    },

    simpanBaru() {
      if (!this.validasiBaru()) return;
      this.stok.push({
        kode: this.formBaru.kode.trim(),
        judul: this.formBaru.judul.trim(),
        kategori: this.formBaru.kategori,
        upbjj: this.formBaru.upbjj,
        lokasiRak: this.formBaru.lokasiRak.trim(),
        harga: Number(this.formBaru.harga),
        qty: Number(this.formBaru.qty),
        safety: Number(this.formBaru.safety),
        catatanHTML: this.formBaru.catatanHTML.trim()
      });
      this.tutupModalTambah();
      this.tampilNotif('success', `✅ Bahan ajar "${this.formBaru.judul}" berhasil ditambahkan!`);
    },

    // ── MODAL EDIT ───────────────────────────────────────
    bukaModalEdit(item) {
      this.indexEdit = this.stok.indexOf(item);
      this.formEdit  = Object.assign({}, item);
      this.errorsEdit = {};
      this.showModalEdit = true;
    },
    tutupModalEdit() { this.showModalEdit = false; },

    validasiEdit() {
      const e = {};
      if (!this.formEdit.judul.trim())   e.judul   = 'Judul wajib diisi.';
      if (!this.formEdit.kategori)       e.kategori= 'Pilih kategori.';
      if (!this.formEdit.upbjj)          e.upbjj   = 'Pilih UT-Daerah.';
      if (!this.formEdit.lokasiRak.trim()) e.lokasiRak = 'Lokasi rak wajib diisi.';
      const harga = Number(this.formEdit.harga);
      if (!this.formEdit.harga || isNaN(harga) || harga <= 0) e.harga = 'Harga harus angka positif.';
      const qty = Number(this.formEdit.qty);
      if (this.formEdit.qty === '' || isNaN(qty) || qty < 0)  e.qty   = 'Qty harus angka ≥ 0.';
      const safety = Number(this.formEdit.safety);
      if (this.formEdit.safety === '' || isNaN(safety) || safety < 0) e.safety = 'Safety stok harus angka ≥ 0.';
      this.errorsEdit = e;
      return Object.keys(e).length === 0;
    },

    simpanEdit() {
      if (!this.validasiEdit()) return;
      this.$set(this.stok, this.indexEdit, Object.assign({}, this.formEdit, {
        harga:  Number(this.formEdit.harga),
        qty:    Number(this.formEdit.qty),
        safety: Number(this.formEdit.safety)
      }));
      this.tutupModalEdit();
      this.tampilNotif('success', `✅ Data "${this.formEdit.judul}" berhasil diperbarui!`);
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
