// Service Worker untuk "Laporan Pengurus Dalail"
// Tugasnya cuma menyimpan tampilan (HTML/manifest/ikon) di cache HP supaya
// aplikasi tetap bisa kebuka walau internet lagi lemot/putus. Data absensi
// sendiri (Firestore) TIDAK di-cache di sini — itu sudah ditangani otomatis
// oleh Firebase (offline persistence) di dalam aplikasi.

const CACHE_NAME = 'dalail-shell-v1';
const FILES_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Saat pertama diinstall: simpan file-file dasar ke cache.
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(FILES_TO_CACHE))
      .catch((err) => console.log('SW: gagal menyimpan cache awal:', err))
  );
});

// Saat versi baru aktif: buang cache versi lama supaya tidak menumpuk.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Strategi: untuk permintaan ke Firebase/Firestore/Google Fonts, biarkan lewat
// jaringan langsung (jangan dicampuri) — itu urusan SDK Firebase sendiri.
// Untuk file lain (tampilan aplikasi), coba cache dulu (biar cepat & bisa
// offline), sambil diam-diam perbarui cache-nya dari jaringan di belakang.
self.addEventListener('fetch', (event) => {
  const url = event.request.url;
  const domainDilewati = ['firestore.googleapis.com', 'googleapis.com', 'gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
  if (domainDilewati.some((d) => url.includes(d))) {
    return; // tidak di-intercept, biar browser yang urus langsung
  }

  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const jaringan = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return res;
        })
        .catch(() => cached);
      return cached || jaringan;
    })
  );
});
