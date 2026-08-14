<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Laporan Pengurus Dalail</title>
  <meta name="theme-color" content="#1C1B1A">
  <meta name="description" content="Sistem Informasi Manajemen Pondok Pesantren Dalail">
  <link rel="manifest" href="manifest.json">
  <link rel="icon" href="icon-192.png">
  <link rel="apple-touch-icon" href="icon-192.png">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="apple-mobile-web-app-title" content="Laporan Dalail">
  <script src="https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js"></script>
  <script src="https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore-compat.js"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    /* ================= DESAIN DASAR (mengikuti prototype-absensi-santri) ================= */
    :root{
      --yellow: #FFC845;
      --yellow-deep: #E8A93B;
      --cream: #FFFBF2;
      --cream-card: #FFF3D6;
      --black: #1C1B1A;
      --white: #FFFFFF;
      --gray: #8A8578;
      --green: #4CAF6D;
      --red: #E4572E;
      --blue: #4A90D9;
      --radius-lg: 28px;
      --radius-md: 16px;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Plus Jakarta Sans', 'Segoe UI', sans-serif; }
    html { -webkit-text-size-adjust: 100%; }
    h1, h2, h3, h4 { font-family: 'Baloo 2', 'Plus Jakarta Sans', sans-serif; }
    body { background-color: #EDEAE0; color: var(--black); width: 100%; margin: 0; padding: 0; font-size: 16px; }
    .mobile-container { width: 100%; min-height: 100vh; background-color: var(--cream); position: relative; overflow-x: hidden; padding-bottom: 78px; }

    /* Di layar besar (tablet/PC), tampilkan sebagai "bingkai HP" di tengah */
    @media (min-width: 640px) {
      body { display: flex; justify-content: center; padding: 24px 0; background-color: #EDEAE0; }
      .mobile-container { width: 440px; min-height: 90vh; border-radius: var(--radius-lg); box-shadow: 0 20px 60px rgba(0,0,0,0.25); overflow: hidden; }
    }

    /* ================= ANIMASI TRANSISI (beda gaya tiap jenis perpindahan) ================= */

    /* 1) Buka menu divisi → seperti membuka APLIKASI di HP (zoom dari kartu yang ditekan) */
    @keyframes bukaSepertiApp { from { opacity: 0; transform: scale(0.25); } to { opacity: 1; transform: scale(1); } }
    @keyframes tutupSepertiApp { from { opacity: 1; transform: scale(1); } to { opacity: 0; transform: scale(0.25); } }
    [id^="sub-"] { transform-origin: 50% 50%; }
    [id^="sub-"].sedang-buka { animation: bukaSepertiApp 0.34s cubic-bezier(.2,.9,.32,1); }
    [id^="sub-"].sedang-tutup { animation: tutupSepertiApp 0.24s cubic-bezier(.4,0,1,1) forwards; }

    /* 2) Pindah tab bawah (Beranda/Histori/Pengaturan, sejajar bukan maju-mundur) → fade halus + naik dikit */
    @keyframes fadeNaikTipis { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
    .halaman-utama { animation: fadeNaikTipis 0.26s ease; }

    /* 3) Pop-up/modal → muncul seperti bottom-sheet, naik dari bawah */
    @keyframes naikDariBawah { from { opacity: 0; transform: translateY(45px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
    .modal-content { animation: naikDariBawah 0.3s cubic-bezier(.22,1,.36,1); }

    /* 4) Kartu santri dalam daftar → muncul beruntun (stagger), bukan langsung semua */
    @keyframes kartuMuncul { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    .santri-card { animation: kartuMuncul 0.34s ease backwards; }
    .santri-card:nth-child(1) { animation-delay: .02s; } .santri-card:nth-child(2) { animation-delay: .06s; }
    .santri-card:nth-child(3) { animation-delay: .10s; } .santri-card:nth-child(4) { animation-delay: .14s; }
    .santri-card:nth-child(5) { animation-delay: .18s; } .santri-card:nth-child(6) { animation-delay: .22s; }
    .santri-card:nth-child(n+7) { animation-delay: .24s; }

    /* 5) Chip & tab kelas saat DIPILIH/AKTIF → mengembang sekilas lalu balik (pop) */
    @keyframes popAktif { 0% { transform: scale(1); } 45% { transform: scale(1.13); } 100% { transform: scale(1); } }
    .chip.active, .kelas-tab.active { animation: popAktif 0.3s ease; }

    /* 6) Ikon tab navigasi bawah saat jadi aktif → melompat kecil */
    @keyframes navMelompat { 0% { transform: scale(1); } 50% { transform: scale(1.2) translateY(-2px); } 100% { transform: scale(1); } }
    .nav-item.active .nav-ic-wrap { animation: navMelompat 0.35s ease; }

    /* 7) Semua tombol saat DITEKAN (jari nempel di layar) → mengecil cepat, tactile */
    .menu-item, .btn-submit, .btn-absen, .btn-mini, .nav-item, .chip, .kelas-tab, .btn-alasan, .btn-sembuh, .btn-outline {
      transition: transform 0.1s ease, box-shadow 0.15s ease, background-color 0.18s ease, color 0.18s ease;
    }
    .menu-item:active, .btn-submit:active, .btn-absen:active, .btn-mini:active, .kelas-tab:active, .btn-alasan:active, .btn-sembuh:active, .btn-outline:active { transform: scale(0.94); }
    .nav-item { transition: color 0.15s ease; }
    .nav-item .nav-ic-wrap { transition: background-color 0.2s ease; }

    /* ================= HALAMAN LOGIN ================= */
    #halaman-login { display: block; background: var(--black); min-height: 100vh; position: relative; overflow: hidden; }
    #halaman-login::before { content: ''; position: absolute; width: 280px; height: 280px; background: var(--yellow); border-radius: 58% 42% 63% 37% / 41% 51% 49% 59%; top: -110px; right: -90px; opacity: 0.95; }
    #halaman-login::after { content: ''; position: absolute; width: 170px; height: 170px; background: var(--yellow-deep); border-radius: 63% 37% 41% 59% / 51% 44% 56% 49%; bottom: -70px; left: -55px; opacity: 0.55; }
    .header-bg { position: relative; z-index: 2; display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--white); padding: 70px 20px 10px; }
    .logo-container { width: 84px; height: 84px; background-color: var(--yellow); border-radius: 63% 37% 41% 59% / 51% 44% 56% 49%; display: flex; justify-content: center; align-items: center; margin-bottom: 16px; overflow: hidden; }
    .logo-container img { width: 82%; height: auto; }
    .header-bg h1 { font-size: 25px; font-weight: 700; letter-spacing: 0.5px; }
    .header-bg p { font-size: 13px; opacity: 0.6; margin-top: 2px; }
    .login-form { position: relative; z-index: 2; padding: 25px 28px 40px; }
    .login-form h2 { color: var(--white); margin-bottom: 20px; font-size: 20px; font-weight: 700; text-align: center; }
    .input-group { margin-bottom: 15px; }
    .input-group input, .form-input, .form-select { width: 100%; padding: 15px 16px; border: 1.5px solid #EDE7D5; background-color: var(--white); border-radius: var(--radius-md); font-size: 15px; outline: none; color: var(--black); }
    .input-group input:focus, .form-input:focus, .form-select:focus { border-color: var(--yellow-deep); }
    #halaman-login .input-group input { background: rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.15); color: var(--white); }
    #halaman-login .input-group input::placeholder { color: rgba(255,255,255,0.35); }
    .btn-submit { width: 100%; padding: 16px; background-color: var(--black); color: var(--yellow); border: none; border-radius: var(--radius-md); font-size: 15px; font-weight: 700; font-family: 'Baloo 2', sans-serif; cursor: pointer; margin-top: 10px; }
    .login-hint { text-align: center; font-size: 12px; color: rgba(255,255,255,0.45); margin-top: 18px; line-height: 1.5; position: relative; z-index: 2; }
    .btn-outline { background: transparent; color: var(--black); border: 1.5px solid var(--black); text-align: center; }

    /* ================= NAVIGASI BAWAH ================= */
    .bottom-nav { position: fixed; bottom: 0; left: 0; right: 0; width: 100%; max-width: 440px; margin: 0 auto; background-color: var(--white); display: flex; justify-content: space-around; align-items: center; padding: 12px 0 16px; border-top: 1px solid #EFEAD9; z-index: 100; }
    .nav-item { display: flex; flex-direction: column; align-items: center; gap: 3px; color: var(--gray); font-size: 11px; font-weight: 700; cursor: pointer; }
    .nav-item .nav-ic-wrap { width: 38px; height: 26px; display: flex; align-items: center; justify-content: center; border-radius: 100px; font-size: 17px; }
    .nav-item span:first-child { font-size: 17px; }
    .nav-item.active { color: var(--black); }
    .nav-item.active .nav-ic-wrap { background: var(--yellow); }

    /* ================= DASHBOARD ================= */
    .halaman-utama { display: none; background-color: var(--cream); min-height: 100vh; padding-bottom: 70px;}
    .header-dash { background-color: var(--black); padding: 26px 20px 30px; border-bottom-left-radius: 26px; border-bottom-right-radius: 26px; color: var(--white); position: relative; overflow: hidden; }
    .header-dash::after { content: ''; position: absolute; width: 160px; height: 160px; background: var(--yellow); border-radius: 58% 42% 63% 37% / 41% 51% 49% 59%; top: -70px; right: -50px; opacity: 0.9; z-index: 0; }
    .header-dash > * { position: relative; z-index: 1; }
    .header-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    .info-card { background-color: var(--white); color: var(--black); padding: 16px; border-radius: var(--radius-md); box-shadow: 0 8px 22px rgba(0,0,0,0.18); }
    .info-card p, .info-card h1, .info-card span { color: var(--black); }
    .menu-section { padding: 20px; }
    .grid-menu { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; text-align: left; }
    .menu-item { background: var(--white); border-radius: var(--radius-md); padding: 15px; display: flex; flex-direction: column; gap: 8px; color: var(--black); cursor: pointer; box-shadow: 0 2px 10px rgba(0,0,0,0.05); border: 2px solid transparent; }
    .menu-item:active { border-color: var(--yellow); }
    .menu-icon { width: 40px; height: 40px; background-color: var(--cream-card); border-radius: 63% 37% 41% 59% / 51% 44% 56% 49%; display: flex; justify-content: center; align-items: center; font-size: 19px; color: var(--yellow-deep); }
    .menu-item span { font-size: 13.5px; font-weight: 700; font-family: 'Baloo 2', sans-serif; color: var(--black); }
    .menu-item .menu-sub { font-size: 11px; font-weight: 500; font-family: 'Plus Jakarta Sans', sans-serif; color: var(--gray); }
    .avatar-blob { width: 40px; height: 40px; background: var(--yellow); border-radius: 63% 37% 41% 59% / 51% 44% 56% 49%; display: flex; align-items: center; justify-content: center; font-weight: 800; color: var(--black); font-family: 'Baloo 2', sans-serif; font-size: 13px; }

    /* ================= HALAMAN MENU DALAM ================= */
    .page-header { background-color: var(--black); padding: 22px 20px; border-bottom-left-radius: 22px; border-bottom-right-radius: 22px; display: flex; align-items: center; gap: 15px; color: var(--white); position: relative; overflow: hidden; }
    .page-header::after { content: ''; position: absolute; width: 110px; height: 110px; background: var(--yellow); border-radius: 63% 37% 41% 59% / 51% 44% 56% 49%; top: -55px; right: -35px; opacity: 0.85; z-index: 0; }
    .page-header > * { position: relative; z-index: 1; }
    .page-header h2 { font-size: 18px; font-weight: 700; }
    .btn-back { background: rgba(255,255,255,0.15); border: none; color: var(--white); font-size: 18px; cursor: pointer; padding: 8px 10px; border-radius: 12px; }
    .page-content { padding: 20px; }

    .santri-card { background: var(--white); padding: 15px; border-radius: var(--radius-md); box-shadow: 0 2px 10px rgba(0,0,0,0.05); margin-bottom: 12px; display: flex; align-items: center; gap: 14px; color: var(--black); }
    .santri-foto { width: 46px; height: 46px; background-color: var(--cream-card); border-radius: 50%; display: flex; justify-content: center; align-items: center; color: var(--yellow-deep); font-weight: 800; font-family: 'Baloo 2', sans-serif; flex-shrink: 0; font-size: 14px;}
    .santri-info h4 { color: var(--black); font-size: 15px; margin-bottom: 3px; font-weight: 700; }
    .santri-info p { color: var(--gray); font-size: 12.5px; }

    /* Tombol Absen & Modal */
    .btn-absen { border: none; border-radius: 9px; padding: 11px 16px; font-size: 17px; cursor: pointer; margin-left: 5px; box-shadow: 0 2px 6px rgba(0,0,0,0.12); }
    .btn-check { background-color: var(--green); color: white; }
    .btn-cross { background-color: var(--red); color: white; }
    .btn-sembuh { background-color: var(--black); color: var(--yellow); border: none; padding: 10px 14px; border-radius: 10px; font-weight: 700; cursor: pointer; font-size: 12.5px; }

    .modal-overlay { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(28,27,26,0.55); z-index: 1000; justify-content: center; align-items: center; }
    .modal-content { background: var(--cream); padding: 22px; border-radius: var(--radius-lg); width: 85%; max-width: 360px; text-align: center; color: var(--black); }
    .modal-content h3 { font-family: 'Baloo 2', sans-serif; }
    .btn-alasan { width: 100%; padding: 14px; border: none; border-radius: var(--radius-md); color: white; font-weight: 700; margin-bottom: 10px; cursor: pointer; font-size: 14.5px; font-family: 'Baloo 2', sans-serif; }

    /* ================= TAMBAHAN ================= */
    .kelas-tabs { display: flex; gap: 8px; overflow-x: auto; margin-bottom: 15px; padding-bottom: 4px; }
    .kelas-tab { padding: 9px 17px; background: var(--cream-card); border-radius: 100px; font-size: 13.5px; font-weight: 700; color: var(--yellow-deep); cursor: pointer; white-space: nowrap; flex-shrink: 0; }
    .kelas-tab.active { background: var(--black); color: var(--yellow); }
    .hint-empty { color: var(--gray); font-size: 13.5px; text-align: center; margin-top: 25px; }
    .chip { display: inline-block; padding: 7px 12px; border-radius: 100px; font-size: 12px; font-weight: 700; background: var(--cream-card); color: var(--black); cursor: pointer; margin-right: 6px; margin-top: 4px; }
    .chip.active { background: var(--black); color: var(--yellow); }
    .btn-mini { padding: 9px 13px; border: none; border-radius: 9px; font-size: 12.5px; font-weight: 700; cursor: pointer; white-space: nowrap; }
    .status-text { font-size: 12.5px; margin-top: 2px; font-weight: 600; }
    .foto-preview { width: 46px; height: 46px; border-radius: 50%; object-fit: cover; flex-shrink: 0; }
    .foto-preview-lg { width: 72px; height: 72px; border-radius: 50%; object-fit: cover; }
    .upload-box { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; background: var(--cream-card); padding: 10px 12px; border-radius: var(--radius-md); color: var(--black); }
    .upload-box input[type="file"] { font-size: 11px; flex: 1; }
    .badge-divisi { display: inline-block; background: var(--cream-card); color: var(--yellow-deep); padding: 4px 9px; border-radius: 8px; font-size: 10.5px; font-weight: 700; }
    .field-label { font-size: 12px; font-weight: 700; color: var(--gray); margin: 10px 0 6px; display: block; }
    .checkbox-row { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; font-size: 13px; color: var(--black); }
  </style>
</head>
<body>

  <div class="mobile-container">

    <div id="halaman-login">
      <div class="header-bg">
        <div class="logo-container"><span style="color:var(--yellow-deep);font-weight:bold;font-size:26px;">SD</span></div>
        <h1>SIM DALAIL</h1><p>Sistem Informasi Manajemen</p>
      </div>
      <div class="login-form">
        <h2>Login Pengurus</h2>
        <div class="input-group"><input type="text" placeholder="Username" id="username"></div>
        <div class="input-group"><input type="password" placeholder="Password" id="password"></div>
        <button class="btn-submit" id="btnMasuk" onclick="prosesLogin()" disabled style="opacity:0.7;">Memuat data...</button>
        <p class="login-hint" id="loginHint"></p>
      </div>
    </div>

    <div id="nav-beranda" class="halaman-utama">
      <div class="header-dash">
        <div class="header-top">
          <div><p style="font-size: 12px; opacity: 0.8; color: var(--gray);">Selamat Datang,</p><h2 style="font-size: 18px; color:var(--black);" id="nama-pengurus">Admin</h2></div>
          <div class="avatar-blob" id="avatar-inisial">AD</div>
        </div>
        <div class="info-card">
          <p style="font-size: 12px; color: var(--gray);">Total Santri Aktif</p>
          <h1 style="font-size: 24px; color: var(--black);"><span id="total-santri">0</span> <span style="font-size: 13px; font-weight: normal; color: var(--gray);">Santri</span></h1>
        </div>
      </div>

      <!-- WAKTU REALTIME & JADWAL SHOLAT -->
      <div style="padding: 15px 20px 0 20px;">
        <div class="info-card">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #EFEAD9; padding-bottom: 10px; margin-bottom: 10px;">
            <div>
              <h3 id="dash-hari-tanggal" style="font-size: 13px; font-weight: 600; color: var(--yellow-deep);">-</h3>
              <p id="dash-jam-realtime" style="font-size: 19px; font-weight: bold; color: var(--black); letter-spacing: 0.5px;">00:00:00 WIB</p>
            </div>
            <div style="text-align: right;">
              <span style="font-size: 10px; background: var(--cream-card); color: var(--blue); padding: 4px 8px; border-radius: 6px; font-weight: 600; border: 1px solid #EFEAD9;">📍 Waktu Daerah (WIB)</span>
            </div>
          </div>

          <!-- JADWAL SHOLAT -->
          <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; text-align: center;">
            <div style="background: var(--cream-card); padding: 6px 2px; border-radius: 8px; border: 1px solid #EFEAD9;">
              <div style="font-size: 10px; color: var(--gray);">Subuh</div>
              <div style="font-size: 12px; font-weight: bold; color: var(--blue);" id="sholat-subuh">04:30</div>
            </div>
            <div style="background: var(--cream-card); padding: 6px 2px; border-radius: 8px; border: 1px solid #EFEAD9;">
              <div style="font-size: 10px; color: var(--gray);">Dzuhur</div>
              <div style="font-size: 12px; font-weight: bold; color: #fbbf24;" id="sholat-dzuhur">12:00</div>
            </div>
            <div style="background: var(--cream-card); padding: 6px 2px; border-radius: 8px; border: 1px solid #EFEAD9;">
              <div style="font-size: 10px; color: var(--gray);">Ashar</div>
              <div style="font-size: 12px; font-weight: bold; color: #f97316;" id="sholat-ashar">15:15</div>
            </div>
            <div style="background: var(--cream-card); padding: 6px 2px; border-radius: 8px; border: 1px solid #EFEAD9;">
              <div style="font-size: 10px; color: var(--gray);">Maghrib</div>
              <div style="font-size: 12px; font-weight: bold; color: #ef4444;" id="sholat-maghrib">18:00</div>
            </div>
            <div style="background: var(--cream-card); padding: 6px 2px; border-radius: 8px; border: 1px solid #EFEAD9;">
              <div style="font-size: 10px; color: var(--gray);">Isya</div>
              <div style="font-size: 12px; font-weight: bold; color: var(--yellow-deep);" id="sholat-isya">19:15</div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- TAMBAHAN BUTTON GAMBAR REKAP HARIAN -->
      <div style="padding: 15px 20px 0 20px;">
        <div class="info-card" style="margin-bottom: 10px;">
          <label class="field-label" style="margin-top:0;">📅 Tanggal Laporan</label>
          <input type="date" class="form-input" id="tanggalRekap" style="margin-bottom: 4px;">
          <p style="font-size: 11px; color: var(--gray);">Pilih tanggal laporan (bisa hari ini, besok, atau lusa) supaya jelas rekap alfa/izin/sakit untuk hari apa di semua divisi.</p>
        </div>
        <button class="btn-submit" onclick="generateGambarRekap()" style="background-color: var(--blue); color: white; display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 0; margin-bottom: 5px;">
          📸 Download Gambar Rekap Harian
        </button>
      </div>

      <!-- CARD PENGINGAT & JADWAL KEGIATAN HARI INI -->
      <div class="menu-section" style="padding-top: 15px; padding-bottom: 10px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
          <h4 style="color:var(--black); font-size:14px; display:flex; align-items:center; gap:6px;">
            🔔 Pengingat & Jadwal Pengajian
          </h4>
          <button onclick="toggleLihatSemuaJadwal()" id="btn-toggle-jadwal" style="background:none; border:none; color:var(--yellow-deep); font-size:12px; cursor:pointer; font-weight:600;">Lihat Semua</button>
        </div>
        <div id="container-jadwal-hari-ini"></div>
      </div>

      <div class="menu-section" style="padding-top: 5px;">
        <h4 style="margin-bottom: 12px; color:var(--black); font-size:14px;">Menu Divisi</h4>
        <div class="grid-menu">
          <div class="menu-item" id="menu-pendidikan" onclick="bukaSubMenu('sub-pendidikan', false, this)"><div class="menu-icon">📖</div><span>Pendidikan</span><span class="menu-sub">Sorogan, Madrasah, dll</span></div>
          <div class="menu-item" id="menu-ibadah" onclick="bukaSubMenu('sub-ibadah', false, this)"><div class="menu-icon">🕌</div><span>Ibadah</span><span class="menu-sub">Absensi sholat</span></div>
          <div class="menu-item" id="menu-kebersihan" onclick="bukaSubMenu('sub-kebersihan', false, this)"><div class="menu-icon">🧹</div><span>Kebersihan</span><span class="menu-sub">Piket & Roan</span></div>
          <div class="menu-item" id="menu-keamanan" onclick="bukaSubMenu('sub-keamanan', false, this)"><div class="menu-icon">🛡️</div><span>Keamanan</span><span class="menu-sub">Izin & Pelanggaran</span></div>
          <div class="menu-item" id="menu-kesehatan" onclick="bukaSubMenu('sub-kesehatan', false, this)"><div class="menu-icon">🩺</div><span>Kesehatan</span><span class="menu-sub">Catatan sakit</span></div>
          <div class="menu-item" id="menu-data" onclick="bukaSubMenu('sub-data', false, this)"><div class="menu-icon">👥</div><span>Data Santri</span><span class="menu-sub">Kelas & profil</span></div>
          <div class="menu-item" id="menu-input" onclick="bukaSubMenu('sub-input', false, this)"><div class="menu-icon">➕</div><span>Input Data</span><span class="menu-sub">Tambah santri/pengurus</span></div>
        </div>
      </div>
    </div>

    <div id="nav-histori" class="halaman-utama">
      <div class="page-header"><h2 style="font-size: 18px; margin: 0 auto;">Histori Bulanan</h2></div>
      <div class="page-content">
        <select class="form-input" id="filterDivisiHistori" onchange="filterHistori()" style="margin-bottom:12px;">
          <option value="Semua">Semua Divisi</option>
          <option value="Pendidikan">Pendidikan</option>
          <option value="Peribadatan">Peribadatan (Ibadah)</option>
          <option value="Kebersihan">Kebersihan</option>
          <option value="Keamanan">Keamanan</option>
        </select>
        <input type="text" id="search-histori" placeholder="🔍 Cari nama santri / keterangan..." class="form-input" style="margin-bottom: 12px;" oninput="filterHistori()">
        <div id="histori-list"></div>
      </div>
    </div>

    <div id="nav-pengaturan" class="halaman-utama">
      <div class="page-header"><h2 style="font-size: 18px; margin: 0 auto;">Pengaturan Sistem</h2></div>
      <div class="page-content">
        <div class="santri-card" style="display:block;">
          <h4 style="margin-bottom:6px; color:var(--yellow-deep);" id="profil-nama">-</h4>
          <p id="profil-role">-</p>
        </div>
        
        <!-- EDIT PROFIL ADMIN -->
        <div class="santri-card" style="display:block; margin-top:20px;">
          <h4 style="margin-bottom:10px; color:#2c3e50;">⚙️ Profil Saya (Edit)</h4>
          <label class="field-label" style="margin-top:0;">Nama Lengkap</label>
          <input type="text" class="form-input" id="editProfilNama" style="margin-bottom: 10px;">
          <label class="field-label" style="margin-top:0;">Username</label>
          <input type="text" class="form-input" id="editProfilUsername" style="margin-bottom: 10px;">
          <label class="field-label" style="margin-top:0;">Password Baru</label>
          <input type="password" class="form-input" id="editProfilPassword" placeholder="Kosongkan jika tidak diubah" style="margin-bottom: 10px;">
          <button class="btn-submit" onclick="simpanProfilSaya()">Simpan Profil</button>
        </div>

        <button class="btn-submit btn-outline" onclick="tampilAlert('Semester telah direset! Data lama masuk ke arsip.')">📅 Reset Semester</button>

        <div id="pengaturan-kelola-admin" style="display:none; margin-top:20px;">
          <h4 style="margin-bottom:10px; color:#2c3e50;">Kelola Admin</h4>
          <div id="list-kelola-admin"></div>
          <div class="santri-card" style="display:block; margin-top:10px;">
            <label class="field-label" style="margin-top:0;">Tambah Admin Baru</label>
            <input type="text" class="form-input" id="inputNamaAdmin" placeholder="Nama Lengkap" style="margin-bottom: 10px;">
            <input type="text" class="form-input" id="inputUsernameAdmin" placeholder="Username" style="margin-bottom: 10px;">
            <input type="text" class="form-input" id="inputPasswordAdmin" placeholder="Password" style="margin-bottom: 10px;">
            <button class="btn-submit" onclick="tambahAdmin()">Tambah Admin</button>
          </div>
        </div>

        <div id="pengaturan-kelola-pengurus" style="display:none; margin-top:20px;">
          <h4 style="margin-bottom:10px; color:#2c3e50;">Kelola Pengurus</h4>
          <div id="list-kelola-pengurus"></div>
        </div>

        <button class="btn-submit" style="background-color: #e74c3c; margin-top:20px;" onclick="logout()">🚪 Keluar (Logout)</button>
      </div>
    </div>

    <!-- ======================= PENDIDIKAN ======================= -->
    <div id="sub-pendidikan" style="display: none; min-height: 100vh; background-color: var(--cream);">
      <div class="page-header"><button class="btn-back" onclick="tutupSubMenu()">⬅️</button><h2>Absensi Pendidikan</h2></div>
      <div class="page-content">
        <div class="kelas-tabs" style="margin-bottom: 14px;">
          <div class="kelas-tab" id="tab-pendidikan-santri" onclick="gantiModePendidikan('santri')" style="flex:1; text-align:center;">🎓 Absensi Santri</div>
          <div class="kelas-tab" id="tab-pendidikan-guru" onclick="gantiModePendidikan('guru')" style="flex:1; text-align:center;">🧑‍🏫 Absensi Guru</div>
        </div>

        <div id="wrap-pendidikan-santri">
          <select class="form-input" id="jenisPendidikan" onchange="gantiJenisPendidikan()" style="font-weight: bold; color: var(--yellow-deep); margin-bottom: 12px;">
            <option value="sorogan">📖 Sorogan</option>
            <option value="alquran">📖 Al-Qur'an</option>
            <option value="madrasah">🏫 Madrasah</option>
            <option value="maktubah">🕌 Maktubah</option>
            <option value="muhafadzoh">📜 Muhafadzoh</option>
          </select>
          <input type="text" id="search-pendidikan" placeholder="🔍 Cari nama santri..." class="form-input" style="margin-bottom: 12px;" oninput="renderListPendidikan()">
          <div class="kelas-tabs" id="kelas-tabs-pendidikan"></div>
          <div id="list-pendidikan"></div>
        </div>

        <div id="wrap-pendidikan-guru" style="display:none;">
          <input type="text" id="search-guru-pendidikan" placeholder="🔍 Cari nama ustadz/ustadzah..." class="form-input" style="margin-bottom: 12px;" oninput="renderListGuruPendidikan()">
          <div id="list-guru-pendidikan"></div>
        </div>
      </div>
    </div>

    <!-- ======================= IBADAH ======================= -->
    <div id="sub-ibadah" style="display: none; min-height: 100vh; background-color: var(--cream);">
      <div class="page-header"><button class="btn-back" onclick="tutupSubMenu()">⬅️</button><h2>Absensi Ibadah</h2></div>
      <div class="page-content">
        <select class="form-input" id="waktuIbadah" onchange="gantiWaktuIbadah()" style="font-weight: bold; color: var(--yellow-deep); margin-bottom: 12px;">
          <option value="Subuh">🌅 Subuh</option>
          <option value="Dzuhur">☀️ Dzuhur</option>
          <option value="Ashar">⛅ Ashar</option>
          <option value="Maghrib">🌇 Maghrib</option>
          <option value="Isya">🌃 Isya</option>
        </select>
        <input type="text" id="search-ibadah" placeholder="🔍 Cari nama santri..." class="form-input" style="margin-bottom: 12px;" oninput="renderListIbadah()">
        <div class="kelas-tabs" id="kelas-tabs-ibadah"></div>
        <div id="list-ibadah"></div>
      </div>
    </div>

    <!-- ======================= KEBERSIHAN ======================= -->
    <div id="sub-kebersihan" style="display: none; min-height: 100vh; background-color: var(--cream);">
      <div class="page-header"><button class="btn-back" onclick="tutupSubMenu()">⬅️</button><h2>Absensi Kebersihan</h2></div>
      <div class="page-content">
        <select class="form-input" id="jenisKebersihan" onchange="gantiJenisKebersihan()" style="font-weight: bold; color: var(--yellow-deep); margin-bottom: 12px;">
          <option value="piket-pagi">🧹 Piket Pagi</option>
          <option value="piket-sore">🧹 Piket Sore</option>
          <option value="roan-pagi">🗑️ Roan Pagi</option>
          <option value="roan-sore">🗑️ Roan Sore</option>
        </select>
        <input type="text" id="search-kebersihan" placeholder="🔍 Cari nama santri..." class="form-input" style="margin-bottom: 12px;" oninput="renderListKebersihan()">
        <div class="kelas-tabs" id="kelas-tabs-kebersihan"></div>
        <div id="list-kebersihan"></div>
      </div>
    </div>

    <!-- ======================= KEAMANAN ======================= -->
    <div id="sub-keamanan" style="display: none; min-height: 100vh; background-color: var(--cream);">
      <div class="page-header"><button class="btn-back" onclick="tutupSubMenu()">⬅️</button><h2>Keamanan</h2></div>
      <div class="page-content">
        <select class="form-input" id="jenisKmn" onchange="gantiFormKeamanan()" style="margin-bottom: 12px; font-weight: bold; color: var(--yellow-deep);">
          <option value="izin">📝 Form Izin</option>
          <option value="pelanggaran">⚠️ Pelanggaran</option>
          <option value="rekap">📋 Daftar Pelanggaran (Rekap)</option>
        </select>

        <div id="keamanan-izin">
          <input type="text" id="search-izin" placeholder="🔍 Cari nama santri..." class="form-input" style="margin-bottom: 12px;" oninput="renderListIzin()">
          <div class="kelas-tabs" id="kelas-tabs-izin"></div>
          <div id="list-izin"></div>

          <div id="form-izin-aktif" class="santri-card" style="display:none; flex-direction:column; align-items:stretch;">
            <h4 id="nama-santri-izin" style="margin-bottom:10px; color:var(--yellow-deep);">Buat Izin</h4>
            <label class="field-label">Batas Kembali:</label>
            <input type="datetime-local" class="form-input" id="batasKembaliIzin" style="margin-bottom: 12px;">
            <button class="btn-submit" style="background-color: #3498db;" onclick="simpanIzin()">Simpan Izin</button>
          </div>

          <h4 style="margin:20px 0 10px; color:var(--black);">Daftar Izin Aktif</h4>
          <div id="daftar-izin-aktif"></div>
        </div>

        <div id="keamanan-pelanggaran" style="display:none;">
          <input type="text" id="search-pelanggaran" placeholder="🔍 Cari nama santri..." class="form-input" style="margin-bottom: 12px;" oninput="renderListPelanggaranPilih()">
          <div class="kelas-tabs" id="kelas-tabs-pelanggaran"></div>
          <div id="list-pelanggaran-pilih"></div>

          <div id="form-pelanggaran-aktif" class="santri-card" style="display:none; flex-direction:column; align-items:stretch;">
            <h4 id="nama-santri-pelanggaran" style="margin-bottom:10px; color:var(--yellow-deep);">Catat Pelanggaran</h4>
            <select class="form-input" id="jenisPelanggaranPilih" style="margin-bottom: 10px;" onchange="togglePelanggaranLainnya()">
              <option>Pilih Pelanggaran...</option>
              <option>🚬 Merokok</option>
              <option>💌 Pacaran</option>
              <option>📱 Bawa Elektronik Ilegal</option>
              <option>👊 Bullying</option>
              <option>🕵️ Mencuri</option>
              <option>🎮 Warnet / PS</option>
              <option>🃏 Main Kartu</option>
              <option>🏃 Keluar Babakan</option>
              <option>🏃‍♂️ Kabur</option>
              <option>🚫 Bolos</option>
              <option value="Lainnya">Lainnya...</option>
            </select>
            <input type="text" class="form-input" id="inputPelanggaranLainnya" placeholder="Tuliskan nama pelanggaran..." style="display:none; margin-bottom: 15px;">
            <button class="btn-submit" style="background-color: #e74c3c;" onclick="simpanPelanggaranKeamanan()">Catat Pelanggaran</button>
          </div>
        </div>

        <div id="keamanan-rekap" style="display:none;">
          <select class="form-input" id="filterDivisiKeamanan" onchange="renderRekapPelanggaran('keamanan-rekap-list', this.value)" style="margin-bottom:12px;">
            <option value="Semua">Semua Divisi</option>
            <option value="Pendidikan">Pendidikan</option>
            <option value="Peribadatan">Peribadatan (Ibadah)</option>
            <option value="Kebersihan">Kebersihan</option>
            <option value="Keamanan">Keamanan</option>
          </select>
          <input type="text" id="search-rekap-pelanggaran" placeholder="🔍 Cari nama santri / keterangan..." class="form-input" style="margin-bottom: 12px;" oninput="renderRekapPelanggaran('keamanan-rekap-list', document.getElementById('filterDivisiKeamanan').value)">
          <div id="keamanan-rekap-list"></div>
        </div>
      </div>
    </div>

    <!-- ======================= KESEHATAN ======================= -->
    <div id="sub-kesehatan" style="display: none; min-height: 100vh; background-color: var(--cream);">
      <div class="page-header"><button class="btn-back" onclick="tutupSubMenu()">⬅️</button><h2>Kesehatan</h2></div>
      <div class="page-content">
        <div id="wrap-input-sakit" class="santri-card" style="display:block; margin-bottom:20px;">
          <h4 style="margin-bottom:10px; color:var(--black);">Input Santri Sakit</h4>
          <input type="text" class="form-input" id="namaSakit" placeholder="Nama Santri" style="margin-bottom: 10px;">
          <input type="text" class="form-input" id="keluhanSakit" placeholder="Keluhan / Sakit" style="margin-bottom: 10px;">
          <button class="btn-submit" onclick="simpanSakit()">Tambah Data</button>
        </div>
        <h4 style="margin-bottom:10px; color:var(--black);">Daftar Santri Sakit</h4>
        <input type="text" id="search-sakit" placeholder="🔍 Cari nama santri sakit..." class="form-input" style="margin-bottom: 12px;" oninput="renderDaftarSakit()">
        <div id="daftar-sakit-container"></div>
      </div>
    </div>

    <!-- ======================= DATA SANTRI ======================= -->
    <div id="sub-data" style="display: none; min-height: 100vh; background-color: var(--cream);">
      <div class="page-header"><button class="btn-back" onclick="tutupSubMenu()">⬅️</button><h2>Data Santri</h2></div>
      <div class="page-content">
        <input type="text" id="search-data-santri" placeholder="🔍 Cari nama santri / kamar..." class="form-input" style="margin-bottom: 12px;" oninput="renderListDataSantri()">
        <div class="kelas-tabs" id="kelas-tabs-data"></div>
        <div id="list-data-santri"></div>
      </div>
    </div>

    <!-- ======================= INPUT DATA (ADMIN) ======================= -->
    <div id="sub-input" style="display: none; min-height: 100vh; background-color: var(--cream);">
      <div class="page-header"><button class="btn-back" onclick="tutupSubMenu()">⬅️</button><h2>Input Data</h2></div>
      <div class="page-content">
        <div class="santri-card" style="display: block;">
          <select class="form-input" id="jenisInput" onchange="gantiFormInput()" style="margin-bottom: 15px;">
            <option value="santri">Tambah Santri Baru</option>
            <option value="pengurus">Tambah Pengurus</option>
            <option value="guru">Tambah Ustadz/Ustadzah</option>
          </select>

          <div id="form-santri">
            <div class="upload-box">
              <img id="preview-foto-santri" class="foto-preview-lg" style="display:none;">
              <input type="file" accept="image/*" id="uploadFotoSantri" onchange="bacaFoto(this, function(data){ fotoSantriData=data; let p=document.getElementById('preview-foto-santri'); if(data){ p.src=data; p.style.display='block'; } else { p.style.display='none'; } })">
            </div>
            <input type="text" class="form-input" id="inputNamaSantri" placeholder="Nama Lengkap Santri" style="margin-bottom: 10px;">
            <label class="field-label">Kamar Santri</label>
            <select class="form-input" id="inputKamarSantri" style="margin-bottom: 10px;">
              <option value="Kamar Utsman 1 Dzunnuroin">Kamar Utsman 1 Dzunnuroin</option>
              <option value="Kamar Utsman 2 Dzunnuroin">Kamar Utsman 2 Dzunnuroin</option>
              <option value="Kamar Umar Al-Faruq">Kamar Umar Al-Faruq</option>
              <option value="Komplek Al-'Amrithy">Komplek Al-'Amrithy</option>
              <option value="Kamar Abu Bakar Ash Shiddiq">Kamar Abu Bakar Ash Shiddiq</option>
            </select>
            <label class="field-label">Kelas</label>
            <select class="form-input" id="inputKelasSantri" style="margin-bottom: 10px;">
              <option value="1">Kelas 1</option><option value="2">Kelas 2</option><option value="3">Kelas 3</option><option value="4">Kelas 4</option><option value="5">Kelas 5</option>
            </select>
            <input type="text" class="form-input" id="inputAlamatSantri" placeholder="Alamat" style="margin-bottom: 10px;">
            <input type="text" class="form-input" id="inputAyahSantri" placeholder="Nama Ayah" style="margin-bottom: 10px;">
            <input type="text" class="form-input" id="inputPekerjaanAyahSantri" placeholder="Pekerjaan Ayah" style="margin-bottom: 10px;">
            <input type="text" class="form-input" id="inputIbuSantri" placeholder="Nama Ibu" style="margin-bottom: 10px;">
            <input type="text" class="form-input" id="inputPekerjaanIbuSantri" placeholder="Pekerjaan Ibu" style="margin-bottom: 10px;">
            <button class="btn-submit" onclick="simpanInputSantri()">Simpan Santri</button>
          </div>

          <div id="form-pengurus" style="display: none;">
            <div class="upload-box">
              <img id="preview-foto-pengurus" class="foto-preview-lg" style="display:none;">
              <input type="file" accept="image/*" id="uploadFotoPengurus" onchange="bacaFoto(this, function(data){ fotoPengurusData=data; let p=document.getElementById('preview-foto-pengurus'); if(data){ p.src=data; p.style.display='block'; } else { p.style.display='none'; } })">
            </div>
            <input type="text" class="form-input" id="inputNamaPengurus" placeholder="Nama Lengkap Pengurus" style="margin-bottom: 10px;">
            <label class="field-label">Kelas</label>
            <select class="form-input" id="inputKelasPengurus" style="margin-bottom: 10px;">
              <option value="1">Kelas 1</option><option value="2">Kelas 2</option><option value="3">Kelas 3</option><option value="4">Kelas 4</option><option value="5">Kelas 5</option>
            </select>
            <label class="field-label">Divisi</label>
            <select class="form-input" id="inputDivisi1" style="margin-bottom: 10px;">
              <option>Keamanan</option><option>Kebersihan</option><option>Pendidikan</option><option>Peribadatan</option><option>Rumah Tangga Pesantren</option><option>Kepala Pondok</option><option>Sekretaris & Bendahara</option>
            </select>
            <div class="checkbox-row"><input type="checkbox" id="cekDivisiKedua" onchange="toggleDivisiKedua()"> <label for="cekDivisiKedua">Punya divisi kedua?</label></div>
            <div id="wrapDivisiKedua" style="display:none;">
              <label class="field-label">Divisi Kedua</label>
              <select class="form-input" id="inputDivisi2" style="margin-bottom: 10px;">
                <option>Keamanan</option><option>Kebersihan</option><option>Pendidikan</option><option>Peribadatan</option><option>Rumah Tangga Pesantren</option><option>Kepala Pondok</option><option>Sekretaris & Bendahara</option>
              </select>
            </div>
            <input type="text" class="form-input" id="inputUsernamePengurus" placeholder="Username Login" style="margin-bottom: 10px;">
            <input type="text" class="form-input" id="inputPasswordPengurus" placeholder="Password Login" style="margin-bottom: 10px;">
            <button class="btn-submit" onclick="simpanInputPengurus()">Simpan Pengurus</button>
          </div>

          <div id="form-guru" style="display: none;">
            <div class="upload-box">
              <img id="preview-foto-guru" class="foto-preview-lg" style="display:none;">
              <input type="file" accept="image/*" id="uploadFotoGuru" onchange="bacaFoto(this, function(data){ fotoGuruData=data; let p=document.getElementById('preview-foto-guru'); if(data){ p.src=data; p.style.display='block'; } else { p.style.display='none'; } })">
            </div>
            <input type="text" class="form-input" id="inputNamaGuru" placeholder="Nama Lengkap Ustadz/Ustadzah" style="margin-bottom: 10px;">
            <label class="field-label">Mengajar Apa</label>
            <input type="text" class="form-input" id="inputMengajarGuru" placeholder="mis: Nahwu Shorof Kelas 3 & 4" style="margin-bottom: 10px;">
            <button class="btn-submit" onclick="simpanInputGuru()">Simpan Ustadz/Ustadzah</button>
          </div>
        </div>
      </div>
    </div>

    <!-- ======================= MODAL: ALASAN ABSEN ======================= -->
    <div id="popup-alasan" class="modal-overlay">
      <div class="modal-content">
        <h3 id="nama-santri-popup" style="margin-bottom: 15px; color:#2c3e50;">Nama Santri</h3>
        <button class="btn-alasan" style="background-color: #3498db;" onclick="simpanAlasan('Sakit')">Sakit</button>
        <button class="btn-alasan" style="background-color: #f1c40f;" onclick="simpanAlasan('Izin')">Izin</button>
        <button class="btn-alasan" style="background-color: #e74c3c;" onclick="simpanAlasan('Alfa')">Alfa</button>
        <button class="btn-alasan" style="background-color: #bdc3c7; color: #333;" onclick="tutupPopup()">Batal</button>
      </div>
    </div>

    <!-- ======================= MODAL: UBAH KELAS ======================= -->
    <div id="modal-edit-kelas" class="modal-overlay">
      <div class="modal-content">
        <h3 id="edit-kelas-nama" style="margin-bottom: 15px; color:#2c3e50;">Nama Santri</h3>
        <label class="field-label" style="text-align:left;">Pindah ke Kelas</label>
        <select class="form-input" id="edit-kelas-select" style="margin-bottom: 15px;">
          <option value="1">Kelas 1</option><option value="2">Kelas 2</option><option value="3">Kelas 3</option><option value="4">Kelas 4</option><option value="5">Kelas 5</option>
        </select>
        <button class="btn-alasan" style="background-color: var(--black);" onclick="simpanEditKelas()">Simpan</button>
        <button class="btn-alasan" style="background-color: #bdc3c7; color: #333;" onclick="tutupEditKelas()">Batal</button>
      </div>
    </div>

    <!-- ======================= MODAL: EDIT BIODATA ======================= -->
    <div id="modal-edit-biodata" class="modal-overlay">
      <div class="modal-content" style="text-align:left; max-height:85vh; overflow-y:auto;">
        <h3 style="margin-bottom:15px; text-align:center; color:#2c3e50;">Edit Biodata Santri</h3>
        <input type="hidden" id="edit-id">
        
        <label class="field-label">Nama Santri</label>
        <input type="text" id="edit-nama" class="form-input" style="margin-bottom:10px;">
        
        <label class="field-label">Kamar</label>
        <select id="edit-kamar" class="form-input" style="margin-bottom:10px;">
          <option value="Kamar Utsman 1 Dzunnuroin">Kamar Utsman 1 Dzunnuroin</option>
          <option value="Kamar Utsman 2 Dzunnuroin">Kamar Utsman 2 Dzunnuroin</option>
          <option value="Kamar Umar Al-Faruq">Kamar Umar Al-Faruq</option>
          <option value="Komplek Al-'Amrithy">Komplek Al-'Amrithy</option>
          <option value="Kamar Abu Bakar Ash Shiddiq">Kamar Abu Bakar Ash Shiddiq</option>
        </select>
        
        <label class="field-label">Kelas</label>
        <select id="edit-kelas" class="form-input" style="margin-bottom:10px;">
          <option value="1">Kelas 1</option><option value="2">Kelas 2</option><option value="3">Kelas 3</option><option value="4">Kelas 4</option><option value="5">Kelas 5</option>
        </select>
        
        <label class="field-label">Alamat</label>
        <input type="text" id="edit-alamat" class="form-input" style="margin-bottom:10px;">
        
        <label class="field-label">Nama Ayah</label>
        <input type="text" id="edit-ayah" class="form-input" style="margin-bottom:10px;">
        
        <label class="field-label">Nama Ibu</label>
        <input type="text" id="edit-ibu" class="form-input" style="margin-bottom:10px;">
        
        <div style="display:flex; gap:10px; margin-top:15px;">
          <button class="btn-submit" onclick="simpanEditBiodata()" style="background-color: var(--black); margin-top:0;">Simpan</button>
          <button class="btn-alasan" onclick="document.getElementById('modal-edit-biodata').style.display='none'" style="background-color: #bdc3c7; color: #333; margin-bottom:0;">Batal</button>
        </div>
      </div>
    </div>

    <!-- ======================= MODAL: GENERIK (alert / confirm / prompt) ======================= -->
    <div id="modal-generic" class="modal-overlay">
      <div class="modal-content">
        <h3 id="modal-generic-title" style="margin-bottom: 10px; color:#2c3e50;">Pemberitahuan</h3>
        <p id="modal-generic-msg" style="margin-bottom: 15px; color:#555; font-size: 13px; line-height:1.4;"></p>
        <input type="text" id="modal-generic-input" class="form-input" style="display:none; margin-bottom: 15px;">
        <button class="btn-alasan" id="modal-generic-ok" style="background-color: var(--black);">OK</button>
        <button class="btn-alasan" id="modal-generic-cancel" style="background-color: #bdc3c7; color: #333; display:none;">Batal</button>
      </div>
    </div>

    <div class="bottom-nav" id="menu-bawah" style="display:none;">
      <div class="nav-item active" id="btn-beranda" onclick="pindahNav('nav-beranda', 'btn-beranda')"><div class="nav-ic-wrap">🏠</div><span>Beranda</span></div>
      <div class="nav-item" id="btn-histori" onclick="pindahNav('nav-histori', 'btn-histori')"><div class="nav-ic-wrap">📋</div><span>Histori</span></div>
      <div class="nav-item" id="btn-pengaturan" onclick="pindahNav('nav-pengaturan', 'btn-pengaturan')"><div class="nav-ic-wrap">⚙️</div><span>Pengaturan</span></div>
    </div>

  </div>

  <script>
    /* ======================================================================
       DATA IN-MEMORY
       ====================================================================== */
    let dataAdmin = [ { id: 'a1', username: 'admin', password: 'admin123', nama: 'Admin Utama' } ];

    let dataSantri = [
      { id:'s1', nama:'Ahmad Hasan', kamar:'Kamar Utsman 1 Dzunnuroin', kelas:1, alamat:'Jl. Melati No.1', ayah:'Budi Hartono', pekerjaanAyah:'Petani', ibu:'Siti Aminah', pekerjaanIbu:'Ibu Rumah Tangga', foto:null, status:'aktif' },
      { id:'s2', nama:'Budi Santoso', kamar:'Kamar Utsman 1 Dzunnuroin', kelas:1, alamat:'Jl. Kenanga No.2', ayah:'Slamet Riyadi', pekerjaanAyah:'Pedagang', ibu:'Ani Suryani', pekerjaanIbu:'Guru', foto:null, status:'aktif' },
      { id:'s3', nama:'Zaid Abdullah', kamar:'Kamar Utsman 2 Dzunnuroin', kelas:2, alamat:'Jl. Mawar No.3', ayah:'Abdul Karim', pekerjaanAyah:'Wiraswasta', ibu:'Fatimah', pekerjaanIbu:'Ibu Rumah Tangga', foto:null, status:'aktif' },
      { id:'s4', nama:'Umar Faruq', kamar:'Kamar Umar Al-Faruq', kelas:2, alamat:'Jl. Anggrek No.4', ayah:'Yusuf Hamzah', pekerjaanAyah:'Nelayan', ibu:'Khadijah', pekerjaanIbu:'Pedagang', foto:null, status:'aktif' },
      { id:'s5', nama:'Ali Imran', kamar:'Kamar Umar Al-Faruq', kelas:3, alamat:'Jl. Dahlia No.5', ayah:'Hasan Basri', pekerjaanAyah:'PNS', ibu:'Zulaikha', pekerjaanIbu:'Ibu Rumah Tangga', foto:null, status:'aktif' },
      { id:'s6', nama:'Ibrahim Malik', kamar:'Komplek Al-\'Amrithy', kelas:4, alamat:'Jl. Flamboyan No.6', ayah:'Malik Ibrahim', pekerjaanAyah:'Tukang Kayu', ibu:'Aisyah', pekerjaanIbu:'Penjahit', foto:null, status:'aktif' },
      { id:'s7', nama:'Yusuf Qordhowi', kamar:'Komplek Al-\'Amrithy', kelas:5, alamat:'Jl. Teratai No.7', ayah:'Qordhowi Ahmad', pekerjaanAyah:'Ustadz', ibu:'Maryam', pekerjaanIbu:'Ibu Rumah Tangga', foto:null, status:'aktif' }
    ];

    let dataPengurus = [
      { id:'p1', nama:'Fauzan Ridho', kelas:5, divisi1:'Pendidikan', divisi2:'', username:'fauzan', password:'fauzan123', foto:null },
      { id:'p2', nama:'Salman Al Farisi', kelas:4, divisi1:'Keamanan', divisi2:'Kebersihan', username:'salman', password:'salman123', foto:null },
      { id:'p3', nama:'KH. Ahmad Dahlan', kelas:5, divisi1:'Kepala Pondok', divisi2:'', username:'lurah', password:'lurah123', foto:null },
      { id:'p4', nama:'M. Syafi\'i', kelas:5, divisi1:'Sekretaris & Bendahara', divisi2:'', username:'sekretaris', password:'sekretaris123', foto:null }
    ];

    let dataPelanggaran = []; // rekap semua divisi: {id, tanggal, nama, kelas, divisi, jenis, keterangan}
    let dataSakit = [ { id:'skt-seed-1', nama:'Umar Faruq', keluhan:'Demam', sembuh:false } ];
    let dataIzinAktif = []; // {id, santriId, nama, kelas, batasKembali}

    // DATA USTADZ/USTADZAH (Guru Divisi Pendidikan): {id, nama, mengajar, foto, status:'aktif'}
    let dataGuru = [
      { id:'g1', nama:'Ust. Abdul Hamid', mengajar:'Nahwu Shorof - Kelas 3 & 4', foto:null, status:'aktif' },
      { id:'g2', nama:'Ustzh. Nur Aisyah', mengajar:'Al-Qur\'an - Kelas 1 & 2', foto:null, status:'aktif' }
    ];
    let absensiGuruPendidikan = {}; // key: G_YYYY-MM-DD_guruId -> {status, keterangan}

    let currentUser = null; // {nama, username, isAdmin, divisi:[...]}
    let popupContext = null;
    let fotoSantriData = null;
    let fotoPengurusData = null;
    let fotoGuruData = null;

    function bisaEditDivisi(divisiNama) {
      if (!currentUser) return false;
      if (currentUser.isAdmin) return true;
      let divList = currentUser.divisi || [];
      // Kepala Pondok dan Sekretaris & Bendahara dapat mengedit semua divisi, kecuali fitur input data santri/pengurus baru
      if (divList.includes('Kepala Pondok') || divList.includes('Sekretaris & Bendahara') || divList.includes('Sekretaris') || divList.includes('Bendahara')) {
        return true;
      }
      if (!divisiNama) return true;
      return divList.includes(divisiNama);
    }

    /* ======================================================================
       UTIL
       ====================================================================== */
    function esc(str) {
      if (str === undefined || str === null) return '';
      return String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    }
    function generateId(prefix) { return prefix + '-' + Date.now() + '-' + Math.floor(Math.random() * 1000); }
    function inisial(nama) { return (nama || '').trim().substring(0, 2).toUpperCase(); }
    function cariSantri(id) { return dataSantri.find(s => s.id === id); }
    function santriAktifByKelas(k) { return dataSantri.filter(s => s.kelas == k && s.status === 'aktif'); }
    function cariGuru(id) { return dataGuru.find(g => g.id === id); }
    function guruAktif() { return dataGuru.filter(g => g.status === 'aktif'); }
    function fotoOrInisial(foto, nama) {
      return foto
        ? `<img src="${foto}" class="foto-preview" alt="Foto">`
        : `<div class="santri-foto">${esc(inisial(nama))}</div>`;
    }

    /* ======================================================================
       MODAL GENERIK (Alert, Confirm, Prompt)
       ====================================================================== */
    function tampilAlert(pesan, judul) {
      return new Promise(resolve => {
        let modal = document.getElementById('modal-generic');
        document.getElementById('modal-generic-title').innerText = judul || 'Pemberitahuan';
        document.getElementById('modal-generic-msg').innerText = pesan;
        let input = document.getElementById('modal-generic-input');
        input.style.display = 'none';
        let ok = document.getElementById('modal-generic-ok');
        let batal = document.getElementById('modal-generic-cancel');
        batal.style.display = 'none';
        ok.innerText = 'OK';
        modal.style.display = 'flex';
        ok.onclick = () => { modal.style.display = 'none'; resolve(true); };
      });
    }
    function tampilKonfirmasi(pesan, judul) {
      return new Promise(resolve => {
        let modal = document.getElementById('modal-generic');
        document.getElementById('modal-generic-title').innerText = judul || 'Konfirmasi';
        document.getElementById('modal-generic-msg').innerText = pesan;
        let input = document.getElementById('modal-generic-input');
        input.style.display = 'none';
        let ok = document.getElementById('modal-generic-ok');
        let batal = document.getElementById('modal-generic-cancel');
        ok.innerText = 'Ya';
        batal.innerText = 'Batal';
        batal.style.display = 'inline-block';
        modal.style.display = 'flex';
        function selesai(val) { modal.style.display = 'none'; resolve(val); }
        ok.onclick = () => selesai(true);
        batal.onclick = () => selesai(false);
      });
    }
    function tampilPrompt(pesan, nilaiAwal, judul) {
      return new Promise(resolve => {
        let modal = document.getElementById('modal-generic');
        document.getElementById('modal-generic-title').innerText = judul || 'Masukkan Data';
        document.getElementById('modal-generic-msg').innerText = pesan;
        let input = document.getElementById('modal-generic-input');
        input.style.display = 'block';
        input.value = nilaiAwal || '';
        let ok = document.getElementById('modal-generic-ok');
        let batal = document.getElementById('modal-generic-cancel');
        ok.innerText = 'Simpan';
        batal.innerText = 'Batal';
        batal.style.display = 'inline-block';
        modal.style.display = 'flex';
        setTimeout(() => input.focus(), 50);
        function selesai(val) { modal.style.display = 'none'; resolve(val); }
        ok.onclick = () => selesai(input.value);
        batal.onclick = () => selesai(null);
      });
    }
    function updateTotalSantri() {
      document.getElementById('total-santri').innerText = dataSantri.filter(s => s.status === 'aktif').length;
    }
    function tambahPelanggaran(nama, kelas, divisi, jenis, keterangan) {
      let p = { id: generateId('plg'), tanggal: new Date().toLocaleString('id-ID'), tanggalMs: Date.now(), nama, kelas, divisi, jenis, keterangan };
      dataPelanggaran.unshift(p);
      simpanDokumen('pelanggaran', p.id, p);
    }
    function tambahSakitOtomatis(nama, keterangan) {
      if (!dataSakit.some(d => d.nama === nama && !d.sembuh)) {
        let baru = { id: generateId('skt'), nama, keluhan: keterangan, sembuh: false };
        dataSakit.unshift(baru);
        simpanDokumen('sakit', baru.id, baru);
      }
      renderDaftarSakit();
    }

    /* ======================================================================
       1. LOGIN & AKSES
       ====================================================================== */
    function prosesLogin() {
      let user = document.getElementById('username').value.trim();
      let pass = document.getElementById('password').value.trim();
      if (user === '' || pass === '') { tampilAlert('Isi username dan password dulu!'); return; }

      let a = dataAdmin.find(x => x.username === user && x.password === pass);
      if (a) {
        currentUser = { nama: a.nama, username: a.username, isAdmin: true, divisi: [] };
      } else {
        let p = dataPengurus.find(x => x.username === user && x.password === pass);
        if (!p) { tampilAlert('Username atau password salah!'); return; }
        currentUser = { nama: p.nama, username: p.username, isAdmin: false, divisi: [p.divisi1, p.divisi2].filter(Boolean) };
      }

      simpanSesiLogin();
      masukKeDashboard();
    }

    function simpanSesiLogin() {
      try {
        localStorage.setItem('simDalailSesi', JSON.stringify(currentUser));
      } catch (e) {
        console.log('Gagal menyimpan sesi login:', e);
      }
    }

    function cobaLoginOtomatis() {
      try {
        let mentah = localStorage.getItem('simDalailSesi');
        if (!mentah) return false;
        let sesi = JSON.parse(mentah);
        if (!sesi || typeof sesi.username !== 'string' || typeof sesi.nama !== 'string') return false;
        currentUser = {
          nama: sesi.nama,
          username: sesi.username,
          isAdmin: !!sesi.isAdmin,
          divisi: Array.isArray(sesi.divisi) ? sesi.divisi : []
        };
        return true;
      } catch (e) {
        console.log('Sesi login tersimpan tidak valid, diabaikan:', e);
        return false;
      }
    }

    function masukKeDashboard() {
      document.getElementById('halaman-login').style.display = 'none';
      document.getElementById('nav-beranda').style.display = 'block';
      document.getElementById('menu-bawah').style.display = 'flex';
      document.getElementById('nama-pengurus').innerText = currentUser.nama;
      document.getElementById('avatar-inisial').innerText = inisial(currentUser.nama);
      updateTotalSantri();
      terapkanAksesMenu();
      let elTglRekap = document.getElementById('tanggalRekap');
      if (elTglRekap && !elTglRekap.value) {
        let n = new Date();
        elTglRekap.value = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
      }
    }

    function logout() {
      currentUser = null;
      try { localStorage.removeItem('simDalailSesi'); } catch (e) {}
      document.querySelectorAll('.halaman-utama').forEach(el => el.style.display = 'none');
      document.querySelectorAll('[id^="sub-"]').forEach(el => el.style.display = 'none');
      document.getElementById('menu-bawah').style.display = 'none';
      document.getElementById('username').value = '';
      document.getElementById('password').value = '';
      document.getElementById('halaman-login').style.display = 'block';
    }

    /* ======================================================================
       WAKTU REALTIME & JADWAL PENGINGAT
       ====================================================================== */
    let tampilkanSemuaJadwal = false;
    const MASTER_JADWAL = [
      { id:'j1', nama:'Sorogan Al-Qur\'an / Kitab', waktu:'05:00 WIB', detail:'Setiap setelah Subuh (Kls 1, 2, 4, 5)', divisi:'Pendidikan', icon:'📖', jenis:'rutin', hariList:[0,1,2,3,4,5,6] },
      { id:'j2', nama:'Al-Qur\'an Kelas 3', waktu:'05:00 WIB', detail:'Setiap setelah Subuh khusus Santri Kelas 3', divisi:'Pendidikan', icon:'📖', jenis:'rutin', hariList:[0,1,2,3,4,5,6] },
      { id:'j3', nama:'Maktubah (Kajian)', waktu:'16:00 WIB', detail:'Setiap Sabtu - Kamis (16:00)', divisi:'Pendidikan', icon:'🕌', jenis:'rutin', hariList:[6,0,1,2,3,4] }, // Sab-Kam
      { id:'j4', nama:'Ziaroh Kubur', waktu:'16:00 WIB', detail:'Setiap Hari Jumat sore (16:00)', divisi:'Peribadatan', icon:'🕌', jenis:'khusus', hariList:[5] }, // Jumat
      { id:'j5', nama:'Dzikir Mujahadah', waktu:'18:00 WIB', detail:'Setiap Hari Kamis sore (18:00)', divisi:'Peribadatan', icon:'🤲', jenis:'khusus', hariList:[4] }, // Kamis
      { id:'j6', nama:'Madrasah Diniyah', waktu:'18:00 WIB', detail:'Setiap Jumat - Rabu sore (18:00)', divisi:'Pendidikan', icon:'🏫', jenis:'rutin', hariList:[5,6,0,1,2,3] },
      { id:'j7', nama:'Muhafadzoh (Setoran)', waktu:'20:00 WIB', detail:'Setiap Hari Jumat setelah Isya (20:00)', divisi:'Pendidikan', icon:'📜', jenis:'rutin', hariList:[5] },
      { id:'j8', nama:'Al-Qur\'an Umum (Kls 1,2,4,5)', waktu:'20:00 WIB', detail:'Setiap Sabtu - Rabu setelah Isya (20:00)', divisi:'Pendidikan', icon:'📖', jenis:'rutin', hariList:[6,0,1,2,3] },
      { id:'j9', nama:'Sorogan Kelas 3', waktu:'20:00 WIB', detail:'Setiap setelah Isya khusus Santri Kelas 3', divisi:'Pendidikan', icon:'📖', jenis:'rutin', hariList:[0,1,2,3,4,5,6] },
      { id:'j10', nama:'Maulid Ar-Rasul', waktu:'20:20 WIB', detail:'Setiap Hari Kamis malam Jumat (20:20)', divisi:'Pendidikan', icon:'✨', jenis:'khusus', hariList:[4] }
    ];

    function mulaiWaktuRealtime() {
      updateClock();
      setInterval(updateClock, 1000);
    }

    function updateClock() {
      let now = new Date();
      let hariArr = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      let bulanArr = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
      
      let namaHari = hariArr[now.getDay()];
      let tgl = now.getDate();
      let namaBulan = bulanArr[now.getMonth()];
      let thn = now.getFullYear();

      let jam = String(now.getHours()).padStart(2, '0');
      let menit = String(now.getMinutes()).padStart(2, '0');
      let detik = String(now.getSeconds()).padStart(2, '0');

      let elHariTgl = document.getElementById('dash-hari-tanggal');
      let elJam = document.getElementById('dash-jam-realtime');

      if (elHariTgl) elHariTgl.innerText = `${namaHari}, ${tgl} ${namaBulan} ${thn}`;
      if (elJam) elJam.innerText = `${jam}:${menit}:${detik} WIB`;
    }

    function toggleLihatSemuaJadwal() {
      tampilkanSemuaJadwal = !tampilkanSemuaJadwal;
      let btn = document.getElementById('btn-toggle-jadwal');
      if (btn) btn.innerText = tampilkanSemuaJadwal ? 'Hari Ini' : 'Lihat Semua';
      renderJadwalKegiatan();
    }

    function renderJadwalKegiatan() {
      let cont = document.getElementById('container-jadwal-hari-ini');
      if (!cont) return;

      let now = new Date();
      let dayIdx = now.getDay(); // 0 = Minggu, 1 = Senin, ... 4 = Kamis, 5 = Jumat, 6 = Sabtu

      let list = MASTER_JADWAL;
      if (!tampilkanSemuaJadwal) {
        list = MASTER_JADWAL.filter(j => j.hariList.includes(dayIdx));
      }

      if (list.length === 0) {
        cont.innerHTML = '<div style="background:var(--cream-card); border:1px solid #EFEAD9; padding:12px; border-radius:10px; font-size:12px; color:var(--gray); text-align:center;">Tidak ada jadwal pengajian khusus hari ini.</div>';
        return;
      }

      let html = '';
      list.forEach(j => {
        let isHariIni = j.hariList.includes(dayIdx);
        let badgeHari = isHariIni
          ? '<span style="font-size:10px; background:var(--green); color:#fff; padding:2px 6px; border-radius:4px; font-weight:bold;">HARI INI</span>'
          : '<span style="font-size:10px; background:var(--cream-card); color:var(--gray); padding:2px 6px; border-radius:4px;">Jadwal Rutin</span>';

        html += `<div style="background:var(--cream-card); border:1px solid #EFEAD9; border-radius:10px; padding:10px 12px; margin-bottom:8px; display:flex; align-items:center; justify-content:space-between; gap:10px;">
          <div style="display:flex; align-items:center; gap:10px; flex:1;">
            <div style="font-size:20px; background:var(--cream-card); width:36px; height:36px; border-radius:8px; display:flex; align-items:center; justify-content:center; border:1px solid #EFEAD9;">${j.icon}</div>
            <div>
              <div style="font-size:13px; font-weight:bold; color:var(--black); display:flex; align-items:center; gap:6px;">
                ${esc(j.nama)} ${badgeHari}
              </div>
              <div style="font-size:11px; color:var(--gray); margin-top:2px;">
                ⏱️ <b>${esc(j.waktu)}</b> &bull; ${esc(j.detail)}
              </div>
            </div>
          </div>
        </div>`;
      });

      cont.innerHTML = html;
    }

    const MENU_DIVISI = {
      'menu-pendidikan': 'Pendidikan',
      'menu-ibadah': 'Peribadatan',
      'menu-kebersihan': 'Kebersihan',
      'menu-keamanan': 'Keamanan',
      'menu-kesehatan': 'Rumah Tangga Pesantren',
      'menu-data': null,
      'menu-input': 'ADMIN'
    };
    function terapkanAksesMenu() {
      Object.keys(MENU_DIVISI).forEach(id => {
        let el = document.getElementById(id);
        if (!el) return;
        let req = MENU_DIVISI[id];
        // Semua user dapat melihat semua divisi (menu-pendidikan, ibadah, dll)
        // Hanya menu-input yang membutuhkan akses ADMIN khusus
        let boleh = currentUser.isAdmin || req === null || req !== 'ADMIN';
        el.style.display = boleh ? 'flex' : 'none';
      });
      document.getElementById('pengaturan-kelola-pengurus').style.display = currentUser.isAdmin ? 'block' : 'none';
      document.getElementById('pengaturan-kelola-admin').style.display = currentUser.isAdmin ? 'block' : 'none';
      renderJadwalKegiatan();
    }

    /* ======================================================================
       2. NAVIGASI BAWAH & SUB-MENU
       ====================================================================== */
    function pindahNav(idHalaman, idTombol) {
      document.querySelectorAll('.halaman-utama').forEach(el => el.style.display = 'none');
      document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
      document.getElementById(idHalaman).style.display = 'block';
      document.getElementById(idTombol).classList.add('active');

      if (idHalaman === 'nav-histori') {
        renderRekapPelanggaran('histori-list', document.getElementById('filterDivisiHistori').value);
      }
      if (idHalaman === 'nav-pengaturan') {
        document.getElementById('profil-nama').innerText = currentUser.nama;
        document.getElementById('profil-role').innerText = currentUser.isAdmin ? 'Administrator' : currentUser.divisi.join(' & ');
        document.getElementById('editProfilNama').value = currentUser.nama;
        document.getElementById('editProfilUsername').value = currentUser.username;
        document.getElementById('editProfilPassword').value = '';
        if (currentUser.isAdmin) { renderKelolaPengurus(); renderKelolaAdmin(); }
      }
    }

    function simpanProfilSaya() {
      let nNama = document.getElementById('editProfilNama').value.trim();
      let nUser = document.getElementById('editProfilUsername').value.trim();
      let nPass = document.getElementById('editProfilPassword').value.trim();
      
      if (nNama === '' || nUser === '') { tampilAlert('Nama dan Username tidak boleh kosong!'); return; }
      
      if (nUser !== currentUser.username && usernameSudahDipakai(nUser)) { 
        tampilAlert('Username sudah dipakai, pilih yang lain!'); return; 
      }
      
      if (currentUser.isAdmin) {
        let adm = dataAdmin.find(a => a.username === currentUser.username);
        if (adm) {
          adm.nama = nNama;
          adm.username = nUser;
          if (nPass) adm.password = nPass;
          simpanDokumen('admin', adm.id, adm);
        }
      } else {
        let pgr = dataPengurus.find(p => p.username === currentUser.username);
        if (pgr) {
          pgr.nama = nNama;
          pgr.username = nUser;
          if (nPass) pgr.password = nPass;
          simpanDokumen('pengurus', pgr.id, { ...pgr, foto: '' });
        }
      }
      
      currentUser.nama = nNama;
      currentUser.username = nUser;
      simpanSesiLogin();
      
      document.getElementById('nama-pengurus').innerText = nNama;
      document.getElementById('profil-nama').innerText = nNama;
      document.getElementById('avatar-inisial').innerText = inisial(nNama);
      
      tampilAlert('Profil berhasil diperbarui!');
    }

    const SUBMENU_INIT = {
      'sub-pendidikan': function () {
        document.getElementById('jenisPendidikan').value = 'sorogan';
        pendidikanState = { jenis: 'sorogan', kelas: null };
        renderTabsPendidikan();
        document.getElementById('list-pendidikan').innerHTML = '<p class="hint-empty">Pilih kelas terlebih dahulu</p>';
        gantiModePendidikan('santri');
      },
      'sub-ibadah': function () {
        document.getElementById('waktuIbadah').value = 'Subuh';
        ibadahState = { waktu: 'Subuh', kelas: null };
        renderTabsIbadah();
        document.getElementById('list-ibadah').innerHTML = '<p class="hint-empty">Pilih kelas terlebih dahulu</p>';
      },
      'sub-kebersihan': function () {
        document.getElementById('jenisKebersihan').value = 'piket-pagi';
        kebersihanState = { jenis: 'piket-pagi', kelas: null };
        renderTabsKebersihan();
        document.getElementById('list-kebersihan').innerHTML = '<p class="hint-empty">Pilih kelas terlebih dahulu</p>';
      },
      'sub-keamanan': function () {
        document.getElementById('jenisKmn').value = 'izin';
        izinState = { kelas: null, santriTerpilih: null };
        pelanggaranState = { kelas: null, santriTerpilih: null };
        gantiFormKeamanan();
        renderTabsIzin();
        document.getElementById('list-izin').innerHTML = '<p class="hint-empty">Pilih kelas terlebih dahulu</p>';
        document.getElementById('form-izin-aktif').style.display = 'none';
        renderDaftarIzinAktif();
        renderTabsPelanggaran();
        document.getElementById('list-pelanggaran-pilih').innerHTML = '<p class="hint-empty">Pilih kelas terlebih dahulu</p>';
        document.getElementById('form-pelanggaran-aktif').style.display = 'none';
      },
      'sub-kesehatan': function () { renderDaftarSakit(); },
      'sub-data': function () {
        dataSantriState = { kelas: 1 };
        renderTabsDataSantri();
        renderListDataSantri();
      },
      'sub-input': function () {
        document.getElementById('jenisInput').value = 'santri';
        gantiFormInput();
      }
    };

    function bukaSubMenu(id, dariBack, sumberEl) {
      document.getElementById('nav-beranda').style.display = 'none';
      document.getElementById('menu-bawah').style.display = 'none';
      let target = document.getElementById(id);

      // Titik asal animasi = posisi kartu menu yang ditekan (kalau ada),
      // supaya efeknya "membuka" dari situ — seperti buka aplikasi dari
      // ikon di HP (iPhone/Xiaomi/dsb), bukan zoom dari tengah layar.
      if (sumberEl) {
        let rect = sumberEl.getBoundingClientRect();
        let wrap = document.querySelector('.mobile-container').getBoundingClientRect();
        let ox = ((rect.left + rect.width / 2 - wrap.left) / wrap.width) * 100;
        let oy = ((rect.top + rect.height / 2 - wrap.top) / wrap.height) * 100;
        target.style.transformOrigin = `${ox}% ${oy}%`;
      }

      target.classList.remove('sedang-tutup');
      target.style.display = 'block';
      void target.offsetWidth; // paksa reflow supaya animasinya selalu mengulang dari awal
      target.classList.add('sedang-buka');

      if (SUBMENU_INIT[id]) SUBMENU_INIT[id]();
      if (!dariBack) history.pushState({ layer: 'submenu', id }, '');
    }
    function tutupSubMenu(dariBack) {
      let target = Array.from(document.querySelectorAll('[id^="sub-"]')).find(el => el.style.display === 'block');
      document.getElementById('nav-beranda').style.display = 'block';
      document.getElementById('menu-bawah').style.display = 'flex';
      if (target) {
        // Mengecil kembali ke titik asalnya (kartu menu tadi) — seperti
        // menutup aplikasi kembali ke ikonnya — baru disembunyikan.
        target.classList.remove('sedang-buka');
        target.classList.add('sedang-tutup');
        setTimeout(() => {
          target.style.display = 'none';
          target.classList.remove('sedang-tutup');
        }, 240);
      }
      if (!dariBack) history.back();
    }

    window.addEventListener('popstate', () => {
      let subTerbuka = Array.from(document.querySelectorAll('[id^="sub-"]')).find(el => el.style.display === 'block');
      if (subTerbuka) { tutupSubMenu(true); return; }
    });

    /* ======================================================================
       3. POPUP ALASAN (Sakit / Izin / Alfa) & FIX KESEHATAN
       ====================================================================== */
    function getKeyAbsensi(sub, santriId) {
      let now = new Date();
      let yyyy = now.getFullYear();
      let mm = String(now.getMonth() + 1).padStart(2, '0');
      let dd = String(now.getDate()).padStart(2, '0');
      let todayStr = `${yyyy}-${mm}-${dd}`;

      let subLower = (sub || '').toLowerCase();
      let isWeekly = subLower === 'muhafadzoh' || subLower === 'ziaroh' || subLower === 'mujahadah';

      if (isWeekly) {
        let d = new Date(now);
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() - d.getDay());
        let startOfWeekStr = d.toISOString().split('T')[0];
        return `W_${startOfWeekStr}_${sub}_${santriId}`;
      } else {
        return `D_${todayStr}_${sub}_${santriId}`;
      }
    }

    // Key absensi harian khusus untuk Ustadz/Ustadzah (Divisi Pendidikan)
    function getKeyAbsensiGuru(guruId) {
      let now = new Date();
      let yyyy = now.getFullYear();
      let mm = String(now.getMonth() + 1).padStart(2, '0');
      let dd = String(now.getDate()).padStart(2, '0');
      return `G_${yyyy}-${mm}-${dd}_${guruId}`;
    }

    async function resetAbsensiManual(divisi) {
      if (!bisaEditDivisi(divisi)) {
        tampilAlert('Akses Ditolak! Hanya pengurus divisi atau Pimpinan yang dapat mereset absensi.');
        return;
      }
      let ok = await tampilKonfirmasi(`Yakin ingin mereset/membersihkan lembar absensi ${divisi}? (Catatan pelanggaran di histori tetap tersimpan aman)`);
      if (!ok) return;

      if (divisi === 'Pendidikan') {
        let prefix = getKeyAbsensi(pendidikanState.jenis, '').split('_').slice(0, 2).join('_');
        Object.keys(absensiPendidikan).forEach(k => {
          if (k.startsWith(prefix)) {
            delete absensiPendidikan[k];
            hapusDokumen('absensiPendidikan', k);
          }
        });
        renderListPendidikan();
      } else if (divisi === 'Peribadatan') {
        let prefix = getKeyAbsensi(ibadahState.waktu, '').split('_').slice(0, 2).join('_');
        Object.keys(absensiIbadah).forEach(k => {
          if (k.startsWith(prefix)) {
            delete absensiIbadah[k];
            hapusDokumen('absensiIbadah', k);
          }
        });
        renderListIbadah();
      } else if (divisi === 'Kebersihan') {
        let prefix = getKeyAbsensi(kebersihanState.jenis, '').split('_').slice(0, 2).join('_');
        Object.keys(absensiKebersihan).forEach(k => {
          if (k.startsWith(prefix)) {
            delete absensiKebersihan[k];
            hapusDokumen('absensiKebersihan', k);
          }
        });
        renderListKebersihan();
      }
      tampilAlert(`Absensi ${divisi} telah direset!`);
    }

    function bukaPopupUniversal(nama, santriId, kelas, divisi, sub) {
      popupContext = { nama, santriId, kelas, divisi, sub };
      document.getElementById('nama-santri-popup').innerText = nama;
      document.getElementById('popup-alasan').style.display = 'flex';
    }
    function tutupPopup() {
      document.getElementById('popup-alasan').style.display = 'none';
      popupContext = null;
    }
    async function simpanAlasan(ket) {
      if (!popupContext) return;
      let { nama, santriId, kelas, divisi, sub } = popupContext;

      if (divisi === 'Pendidikan') {
        let key = getKeyAbsensi(sub, santriId);
        absensiPendidikan[key] = { status: ket, keterangan: ket };
        simpanStatusAbsensi('absensiPendidikan', key, absensiPendidikan[key]);
      }
      if (divisi === 'Kebersihan') {
        let key = getKeyAbsensi(sub, santriId);
        absensiKebersihan[key] = { status: ket, keterangan: ket };
        simpanStatusAbsensi('absensiKebersihan', key, absensiKebersihan[key]);
      }
      if (divisi === 'PendidikanGuru') {
        // santriId di sini menampung guruId (memakai mekanisme popup universal yang sama)
        let key = getKeyAbsensiGuru(santriId);
        absensiGuruPendidikan[key] = { status: ket, keterangan: ket };
        simpanStatusAbsensi('absensiGuruPendidikan', key, absensiGuruPendidikan[key]);
      }

      if (ket === 'Alfa' && divisi !== 'PendidikanGuru') tambahPelanggaran(nama, kelas, divisi, 'Alfa', 'Alfa - ' + sub);
      
      // FIX KESEHATAN: Konfirmasi isi keluhan/sakit jika dari divisi lain (khusus santri)
      if (ket === 'Sakit' && divisi !== 'PendidikanGuru') {
        tutupPopup();
        let keluhanInput = await tampilPrompt('Masukkan keluhan/sakit santri (' + nama + '):', 'Sakit', 'Konfirmasi Keluhan Sakit');
        let keluhanFix = (keluhanInput && keluhanInput.trim()) ? keluhanInput.trim() : ('Sakit - kegiatan ' + sub);
        tambahSakitOtomatis(nama, keluhanFix);
      } else {
        tutupPopup();
      }

      kirimAbsensiKeSheet(nama, ket + (divisi === 'PendidikanGuru' ? ' (Mengajar)' : ' (' + sub + ')'), divisi === 'PendidikanGuru' ? 'Pendidikan (Guru)' : divisi);

      if (divisi === 'Pendidikan') renderListPendidikan();
      if (divisi === 'Kebersihan') renderListKebersihan();
      if (divisi === 'PendidikanGuru') renderListGuruPendidikan();
    }

    /* ======================================================================
       4. PENDIDIKAN (Dengan fitur URUNGKAN ALFA / ABSEN & SEARCH)
       ====================================================================== */
    let pendidikanState = { jenis: 'sorogan', kelas: null };
    let absensiPendidikan = {}; // key: jenis|santriId

    function gantiJenisPendidikan() {
      pendidikanState.jenis = document.getElementById('jenisPendidikan').value;
      pendidikanState.kelas = null;
      renderTabsPendidikan();
      document.getElementById('list-pendidikan').innerHTML = '<p class="hint-empty">Pilih kelas terlebih dahulu</p>';
    }
    function renderTabsPendidikan() {
      let html = '';
      [1, 2, 3, 4, 5].forEach(k => html += `<div class="kelas-tab ${pendidikanState.kelas == k ? 'active' : ''}" onclick="pilihKelasPendidikan(${k})">Kelas ${k}</div>`);
      document.getElementById('kelas-tabs-pendidikan').innerHTML = html;
    }
    function pilihKelasPendidikan(k) {
      pendidikanState.kelas = k;
      renderTabsPendidikan();
      renderListPendidikan();
    }

    // FIX PENDIDIKAN: Bisa urungkan alfa / reset status jika salah input santri
    function urungkanPendidikan(santriId, jenis) {
      let key = getKeyAbsensi(jenis, santriId);
      let rec = absensiPendidikan[key];
      if (rec) {
        let s = cariSantri(santriId);
        if (s && rec.status === 'Alfa') {
          // Hapus dari data pelanggaran
          dataPelanggaran = dataPelanggaran.filter(p => !(p.nama === s.nama && p.divisi === 'Pendidikan' && p.jenis === 'Alfa'));
        }
        delete absensiPendidikan[key];
        hapusDokumen('absensiPendidikan', key);
      }
      renderListPendidikan();
    }

    function renderListPendidikan() {
      let k = pendidikanState.kelas, jenis = pendidikanState.jenis;
      let cont = document.getElementById('list-pendidikan');
      if (k === null) { cont.innerHTML = '<p class="hint-empty">Pilih kelas terlebih dahulu</p>'; return; }
      let list = santriAktifByKelas(k);

      let q = (document.getElementById('search-pendidikan')?.value || '').toLowerCase().trim();
      if (q) list = list.filter(s => s.nama.toLowerCase().includes(q));

      let bisaEdit = bisaEditDivisi('Pendidikan');

      // Banner Status Akses & Info Jadwal & Reset Auto
      let bannerAkses = bisaEdit 
        ? `<div style="background:#EAF7EE; border:1px solid var(--green); padding:8px 12px; border-radius:8px; font-size:12px; color:#2F7D4C; margin-bottom:10px; display:flex; align-items:center; gap:6px;">✏️ <b>Mode Input / Edit (Divisi Pendidikan & Pimpinan)</b></div>`
        : `<div style="background:#FDF3E7; border:1px solid var(--yellow-deep); padding:8px 12px; border-radius:8px; font-size:12px; color:#8A5A1F; margin-bottom:10px; display:flex; align-items:center; gap:6px;">🔒 <b>Mode Lihat (Rekapan Mode)</b> &bull; Hanya Divisi Pendidikan & Pimpinan yang dapat mengubah.</div>`;

      let isWeekly = jenis === 'muhafadzoh';
      let badgePeriode = `<div style="background:var(--cream-card); border:1px solid #EFEAD9; padding:8px 12px; border-radius:8px; font-size:12px; color:var(--gray); margin-bottom:10px; display:flex; justify-content:space-between; align-items:center;">
        <span>📅 <b>Periode Absensi:</b> ${isWeekly ? 'Mingguan (Reset Otomatis Tiap Minggu)' : 'Harian (Reset Otomatis Tiap Hari)'}</span>
        ${bisaEdit ? `<button class="btn-mini" style="background:var(--red); color:#fff;" onclick="resetAbsensiManual('Pendidikan')">🔄 Reset Lembar</button>` : ''}
      </div>`;

      let infoJadwal = '';
      if (jenis === 'sorogan') {
        infoJadwal = `<div style="background:var(--cream-card); border:1px solid #EFEAD9; padding:8px 12px; border-radius:8px; font-size:12px; color:var(--gray); margin-bottom:12px;">⏰ <b>Jadwal Sorogan:</b> Setelah Subuh (05:00) Kls 1, 2, 4, 5.<br>🌙 <i>Khusus Kelas 3: Sorogan dilaksanakan setelah Isya (20:00).</i></div>`;
      } else if (jenis === 'alquran') {
        infoJadwal = `<div style="background:var(--cream-card); border:1px solid #EFEAD9; padding:8px 12px; border-radius:8px; font-size:12px; color:var(--gray); margin-bottom:12px;">📖 <b>Jadwal Al-Qur'an:</b><br>- <b>Al-Qur'an Kelas 3:</b> Setiap hari setelah Subuh (05:00).<br>- <b>Al-Qur'an Umum (Kls 1,2,4,5):</b> Setiap selain Kamis & Jumat, setelah Isya (20:00).</div>`;
      } else if (jenis === 'madrasah') {
        infoJadwal = `<div style="background:var(--cream-card); border:1px solid #EFEAD9; padding:8px 12px; border-radius:8px; font-size:12px; color:var(--gray); margin-bottom:12px;">🏫 <b>Jadwal Madrasah:</b> Jumat - Rabu sore (18:00).</div>`;
      } else if (jenis === 'maktubah') {
        infoJadwal = `<div style="background:var(--cream-card); border:1px solid #EFEAD9; padding:8px 12px; border-radius:8px; font-size:12px; color:var(--gray); margin-bottom:12px;">🕌 <b>Jadwal Maktubah:</b> Sabtu - Kamis (16:00).</div>`;
      } else if (jenis === 'muhafadzoh') {
        infoJadwal = `<div style="background:var(--cream-card); border:1px solid #EFEAD9; padding:8px 12px; border-radius:8px; font-size:12px; color:var(--gray); margin-bottom:12px;">📜 <b>Jadwal Muhafadzoh:</b> Setiap Jumat setelah Isya (20:00).</div>`;
      }

      if (list.length === 0) { cont.innerHTML = bannerAkses + badgePeriode + infoJadwal + '<p class="hint-empty">Santri tidak ditemukan / belum ada di kelas ini</p>'; return; }

      let html = bannerAkses + badgePeriode + infoJadwal;
      list.forEach(s => {
        let key = getKeyAbsensi(jenis, s.id);
        let rec = absensiPendidikan[key];
        html += `<div class="santri-card">${fotoOrInisial(s.foto, s.nama)}<div class="santri-info" style="flex:1;"><h4>${esc(s.nama)}</h4>`;

        if (jenis === 'muhafadzoh') {
          if (rec) {
            let warna = rec.status === 'Setor' ? '#2ecc71' : (rec.status === 'Sakit' ? '#3498db' : rec.status === 'Izin' ? '#f1c40f' : '#e74c3c');
            html += `<p class="status-text" style="color:${warna}; font-weight:bold;">${esc(rec.keterangan)}</p></div>`;
            if (bisaEdit) html += `<div><button class="btn-mini" style="background:#e67e22; color:#fff;" onclick="urungkanPendidikan('${s.id}','${jenis}')">Urungkan</button></div>`;
          } else {
            html += `<p class="status-text" style="color:var(--gray);">Belum diabsen</p></div>`;
            if (bisaEdit) html += `<div><button class="btn-absen btn-check" onclick="centangMuhafadzoh('${s.id}')">✔️</button><button class="btn-absen btn-cross" onclick="bukaPopupUniversal('${esc(s.nama)}','${s.id}',${k},'Pendidikan','muhafadzoh')">❌</button></div>`;
          }
        } else {
          if (rec) {
            let warna = rec.status === 'Sakit' ? '#3498db' : rec.status === 'Izin' ? '#f1c40f' : '#e74c3c';
            html += `<p class="status-text" style="color:${warna}; font-weight:bold;">${esc(rec.keterangan)}</p></div>`;
            if (bisaEdit) html += `<div><button class="btn-mini" style="background:#e67e22; color:#fff;" onclick="urungkanPendidikan('${s.id}','${jenis}')">Urungkan</button></div>`;
          } else {
            html += `<p class="status-text" style="color:#2ecc71;">Hadir</p></div>`;
            if (bisaEdit) html += `<div><button class="btn-mini" style="background:#f0f2f5; color:#e74c3c;" onclick="bukaPopupUniversal('${esc(s.nama)}','${s.id}',${k},'Pendidikan','${jenis}')">Tidak Ngaji</button></div>`;
          }
        }
        html += `</div>`;
      });
      cont.innerHTML = html;
    }
    async function centangMuhafadzoh(santriId) {
      let jml = await tampilPrompt('Berapa nadzom setoran hari ini?');
      if (jml === null) return;
      jml = jml.trim();
      if (jml === '' || isNaN(jml)) { tampilAlert('Isi jumlah nadzom dengan angka!'); return; }
      let keyMuhafadzoh = getKeyAbsensi('muhafadzoh', santriId);
      absensiPendidikan[keyMuhafadzoh] = { status: 'Setor', keterangan: 'Setor ' + jml + ' Nadzom' };
      simpanStatusAbsensi('absensiPendidikan', keyMuhafadzoh, absensiPendidikan[keyMuhafadzoh]);
      let s = cariSantri(santriId);
      if (s) kirimAbsensiKeSheet(s.nama, 'Setor ' + jml + ' Nadzom', 'Pendidikan');
      renderListPendidikan();
    }

    /* ======================================================================
       4b. ABSENSI USTADZ/USTADZAH (GURU DIVISI PENDIDIKAN)
       ====================================================================== */
    let pendidikanMode = 'santri'; // 'santri' | 'guru'

    function gantiModePendidikan(mode) {
      pendidikanMode = mode;
      document.getElementById('tab-pendidikan-santri').classList.toggle('active', mode === 'santri');
      document.getElementById('tab-pendidikan-guru').classList.toggle('active', mode === 'guru');
      document.getElementById('wrap-pendidikan-santri').style.display = mode === 'santri' ? 'block' : 'none';
      document.getElementById('wrap-pendidikan-guru').style.display = mode === 'guru' ? 'block' : 'none';
      if (mode === 'guru') renderListGuruPendidikan();
    }

    function urungkanGuru(guruId) {
      let key = getKeyAbsensiGuru(guruId);
      delete absensiGuruPendidikan[key];
      hapusDokumen('absensiGuruPendidikan', key);
      renderListGuruPendidikan();
    }

    function renderListGuruPendidikan() {
      let cont = document.getElementById('list-guru-pendidikan');
      if (!cont) return;
      let list = guruAktif();

      let q = (document.getElementById('search-guru-pendidikan')?.value || '').toLowerCase().trim();
      if (q) list = list.filter(g => g.nama.toLowerCase().includes(q));

      let bisaEdit = bisaEditDivisi('Pendidikan');
      let bannerAkses = bisaEdit
        ? `<div style="background:#EAF7EE; border:1px solid var(--green); padding:8px 12px; border-radius:8px; font-size:12px; color:#2F7D4C; margin-bottom:10px; display:flex; align-items:center; gap:6px;">✏️ <b>Mode Input / Edit (Divisi Pendidikan & Pimpinan)</b></div>`
        : `<div style="background:#FDF3E7; border:1px solid var(--yellow-deep); padding:8px 12px; border-radius:8px; font-size:12px; color:#8A5A1F; margin-bottom:10px; display:flex; align-items:center; gap:6px;">🔒 <b>Mode Lihat (Rekapan Mode)</b> &bull; Hanya Divisi Pendidikan & Pimpinan yang dapat mengubah.</div>`;
      let badgePeriode = `<div style="background:var(--cream-card); border:1px solid #EFEAD9; padding:8px 12px; border-radius:8px; font-size:12px; color:var(--gray); margin-bottom:12px;">📅 <b>Absensi mengajar hari ini</b> &bull; otomatis masuk ke Gambar Rekap Harian.</div>`;

      if (list.length === 0) {
        cont.innerHTML = bannerAkses + badgePeriode + `<p class="hint-empty">${q ? 'Ustadz/Ustadzah tidak ditemukan' : 'Belum ada data ustadz/ustadzah. Tambahkan lewat menu Input Data.'}</p>`;
        return;
      }

      let html = bannerAkses + badgePeriode;
      list.forEach(g => {
        let key = getKeyAbsensiGuru(g.id);
        let rec = absensiGuruPendidikan[key];
        html += `<div class="santri-card">${fotoOrInisial(g.foto, g.nama)}<div class="santri-info" style="flex:1;"><h4>${esc(g.nama)}</h4><p>${esc(g.mengajar || 'Pengajar')}</p>`;
        if (rec) {
          let warna = rec.status === 'Sakit' ? '#3498db' : rec.status === 'Izin' ? '#f1c40f' : '#e74c3c';
          html += `<p class="status-text" style="color:${warna}; font-weight:bold;">${esc(rec.keterangan)}</p></div>`;
          if (bisaEdit) html += `<div><button class="btn-mini" style="background:#e67e22; color:#fff;" onclick="urungkanGuru('${g.id}')">Urungkan</button></div>`;
        } else {
          html += `<p class="status-text" style="color:#2ecc71;">Hadir Mengajar</p></div>`;
          if (bisaEdit) html += `<div><button class="btn-mini" style="background:#f0f2f5; color:#e74c3c;" onclick="bukaPopupUniversal('${esc(g.nama)}','${g.id}',null,'PendidikanGuru','guru')">Tidak Hadir</button></div>`;
        }
        html += `</div>`;
      });
      cont.innerHTML = html;
    }

    /* ======================================================================
       5. IBADAH (FIX: Datanya Masuk Histori Pelanggaran / Peribadatan & SEARCH)
       ====================================================================== */
    let ibadahState = { waktu: 'Subuh', kelas: null };
    let absensiIbadah = {};

    function gantiWaktuIbadah() {
      ibadahState.waktu = document.getElementById('waktuIbadah').value;
      ibadahState.kelas = null;
      renderTabsIbadah();
      document.getElementById('list-ibadah').innerHTML = '<p class="hint-empty">Pilih kelas terlebih dahulu</p>';
    }
    function renderTabsIbadah() {
      let html = '';
      [1, 2, 3, 4, 5].forEach(k => html += `<div class="kelas-tab ${ibadahState.kelas == k ? 'active' : ''}" onclick="pilihKelasIbadah(${k})">Kelas ${k}</div>`);
      document.getElementById('kelas-tabs-ibadah').innerHTML = html;
    }
    function pilihKelasIbadah(k) {
      ibadahState.kelas = k;
      renderTabsIbadah();
      renderListIbadah();
    }

    function toggleIbadahChip(santriId, jenis) {
      if (!bisaEditDivisi('Peribadatan')) {
        tampilAlert('Mode Lihat (Rekapan): Hanya Divisi Peribadatan atau Pimpinan yang dapat mengubah data absensi ibadah.');
        return;
      }
      let key = getKeyAbsensi(ibadahState.waktu, santriId);
      if (!absensiIbadah[key]) absensiIbadah[key] = { sholat: false, qobliyah: false, badiyah: false, masbuk: false };
      let statusBaru = !absensiIbadah[key][jenis];
      absensiIbadah[key][jenis] = statusBaru;
      simpanStatusAbsensi('absensiIbadah', key, absensiIbadah[key]);

      let s = cariSantri(santriId);
      if (s) {
        let labelJenis = '';
        if (jenis === 'sholat') labelJenis = 'Tidak Sholat';
        else if (jenis === 'masbuk') labelJenis = 'Masbuk';
        else if (jenis === 'qobliyah') labelJenis = 'Tidak Qobliyah';
        else if (jenis === 'badiyah') labelJenis = "Tidak Ba'diyah";

        let ketPelanggaran = labelJenis + ' (' + ibadahState.waktu + ')';
        if (statusBaru) {
          tambahPelanggaran(s.nama, s.kelas, 'Peribadatan', labelJenis, ketPelanggaran);
        } else {
          dataPelanggaran = dataPelanggaran.filter(p => !(p.nama === s.nama && p.divisi === 'Peribadatan' && p.jenis === labelJenis && p.keterangan === ketPelanggaran));
        }
      }

      renderListIbadah();
    }

    function renderListIbadah() {
      let k = ibadahState.kelas, waktu = ibadahState.waktu;
      let cont = document.getElementById('list-ibadah');
      if (k === null) { cont.innerHTML = '<p class="hint-empty">Pilih kelas terlebih dahulu</p>'; return; }
      let list = santriAktifByKelas(k);

      let q = (document.getElementById('search-ibadah')?.value || '').toLowerCase().trim();
      if (q) list = list.filter(s => s.nama.toLowerCase().includes(q));

      let bisaEdit = bisaEditDivisi('Peribadatan');
      let bannerAkses = bisaEdit 
        ? `<div style="background:#EAF7EE; border:1px solid var(--green); padding:8px 12px; border-radius:8px; font-size:12px; color:#2F7D4C; margin-bottom:10px;">✏️ <b>Mode Input / Edit (Divisi Peribadatan & Pimpinan)</b></div>`
        : `<div style="background:#FDF3E7; border:1px solid var(--yellow-deep); padding:8px 12px; border-radius:8px; font-size:12px; color:#8A5A1F; margin-bottom:10px;">🔒 <b>Mode Lihat (Rekapan Mode)</b> &bull; Hanya Divisi Peribadatan & Pimpinan yang dapat mengubah.</div>`;

      let badgePeriode = `<div style="background:var(--cream-card); border:1px solid #EFEAD9; padding:8px 12px; border-radius:8px; font-size:12px; color:var(--gray); margin-bottom:10px; display:flex; justify-content:space-between; align-items:center;">
        <span>📅 <b>Periode Absensi:</b> Harian (Reset Otomatis Tiap Hari)</span>
        ${bisaEdit ? `<button class="btn-mini" style="background:var(--red); color:#fff;" onclick="resetAbsensiManual('Peribadatan')">🔄 Reset Lembar</button>` : ''}
      </div>`;

      let infoJadwal = `<div style="background:var(--cream-card); border:1px solid #EFEAD9; padding:8px 12px; border-radius:8px; font-size:12px; color:var(--gray); margin-bottom:12px;">
        🕌 <b>Agenda Rutin Peribadatan:</b><br>
        - <b>Dzikir Mujahadah:</b> Setiap Hari Kamis sore jam 18:00 WIB.<br>
        - <b>Ziaroh Kubur:</b> Setiap Hari Jumat sore jam 16:00 WIB.
      </div>`;

      if (list.length === 0) { cont.innerHTML = bannerAkses + badgePeriode + infoJadwal + '<p class="hint-empty">Santri tidak ditemukan / belum ada di kelas ini</p>'; return; }

      let html = bannerAkses + badgePeriode + infoJadwal;
      list.forEach(s => {
        let key = getKeyAbsensi(waktu, s.id);
        let rec = absensiIbadah[key] || { sholat: false, qobliyah: false, badiyah: false, masbuk: false };
        let ket = [];
        if (rec.sholat) ket.push('Tidak Sholat');
        if (rec.masbuk) ket.push('Masbuk');
        if (rec.qobliyah) ket.push('Tidak Qobliyah');
        if (rec.badiyah) ket.push("Tidak Ba'diyah");

        html += `<div class="santri-card" style="flex-wrap:wrap;">${fotoOrInisial(s.foto, s.nama)}<div class="santri-info" style="flex:1; min-width:150px;"><h4>${esc(s.nama)}</h4>`;
        html += ket.length
          ? `<p class="status-text" style="color:#e74c3c; font-weight:bold;">${esc(ket.join(', '))}</p>`
          : `<p class="status-text" style="color:#2ecc71;">Lengkap</p>`;
        html += `</div><div style="width:100%; margin-top:8px;">`;
        html += `<span class="chip ${rec.sholat ? 'active' : ''}" onclick="toggleIbadahChip('${s.id}','sholat')">Tidak Sholat</span>`;
        html += `<span class="chip ${rec.masbuk ? 'active' : ''}" style="${rec.masbuk ? 'background:var(--yellow-deep); color:white;' : ''}" onclick="toggleIbadahChip('${s.id}','masbuk')">Masbuk</span>`;
        html += `<span class="chip ${rec.qobliyah ? 'active' : ''}" onclick="toggleIbadahChip('${s.id}','qobliyah')">Tidak Qobliyah</span>`;
        html += `<span class="chip ${rec.badiyah ? 'active' : ''}" onclick="toggleIbadahChip('${s.id}','badiyah')">Tidak Ba'diyah</span>`;
        html += `</div></div>`;
      });
      cont.innerHTML = html;
    }

    /* ======================================================================
       6. KEBERSIHAN (SEARCH & RESET)
       ====================================================================== */
    let kebersihanState = { jenis: 'piket-pagi', kelas: null };
    let absensiKebersihan = {};

    function gantiJenisKebersihan() {
      kebersihanState.jenis = document.getElementById('jenisKebersihan').value;
      kebersihanState.kelas = null;
      renderTabsKebersihan();
      document.getElementById('list-kebersihan').innerHTML = '<p class="hint-empty">Pilih kelas terlebih dahulu</p>';
    }
    function renderTabsKebersihan() {
      let html = '';
      [1, 2, 3, 4, 5].forEach(k => html += `<div class="kelas-tab ${kebersihanState.kelas == k ? 'active' : ''}" onclick="pilihKelasKebersihan(${k})">Kelas ${k}</div>`);
      document.getElementById('kelas-tabs-kebersihan').innerHTML = html;
    }
    function pilihKelasKebersihan(k) {
      kebersihanState.kelas = k;
      renderTabsKebersihan();
      renderListKebersihan();
    }
    function renderListKebersihan() {
      let k = kebersihanState.kelas, jenis = kebersihanState.jenis;
      let cont = document.getElementById('list-kebersihan');
      if (k === null) { cont.innerHTML = '<p class="hint-empty">Pilih kelas terlebih dahulu</p>'; return; }
      let list = santriAktifByKelas(k);

      let q = (document.getElementById('search-kebersihan')?.value || '').toLowerCase().trim();
      if (q) list = list.filter(s => s.nama.toLowerCase().includes(q));

      let bisaEdit = bisaEditDivisi('Kebersihan');
      let bannerAkses = bisaEdit 
        ? `<div style="background:#EAF7EE; border:1px solid var(--green); padding:8px 12px; border-radius:8px; font-size:12px; color:#2F7D4C; margin-bottom:10px;">✏️ <b>Mode Input / Edit (Divisi Kebersihan & Pimpinan)</b></div>`
        : `<div style="background:#FDF3E7; border:1px solid var(--yellow-deep); padding:8px 12px; border-radius:8px; font-size:12px; color:#8A5A1F; margin-bottom:10px;">🔒 <b>Mode Lihat (Rekapan Mode)</b> &bull; Hanya Divisi Kebersihan & Pimpinan yang dapat mengubah.</div>`;

      let badgePeriode = `<div style="background:var(--cream-card); border:1px solid #EFEAD9; padding:8px 12px; border-radius:8px; font-size:12px; color:var(--gray); margin-bottom:10px; display:flex; justify-content:space-between; align-items:center;">
        <span>📅 <b>Periode Absensi:</b> Harian (Reset Otomatis Tiap Hari)</span>
        ${bisaEdit ? `<button class="btn-mini" style="background:var(--red); color:#fff;" onclick="resetAbsensiManual('Kebersihan')">🔄 Reset Lembar</button>` : ''}
      </div>`;

      if (list.length === 0) { cont.innerHTML = bannerAkses + badgePeriode + '<p class="hint-empty">Santri tidak ditemukan / belum ada di kelas ini</p>'; return; }

      let html = bannerAkses + badgePeriode;
      list.forEach(s => {
        let key = getKeyAbsensi(jenis, s.id);
        let rec = absensiKebersihan[key];
        html += `<div class="santri-card">${fotoOrInisial(s.foto, s.nama)}<div class="santri-info" style="flex:1;"><h4>${esc(s.nama)}</h4>`;
        if (rec) {
          let warna = rec.status === 'Sakit' ? '#3498db' : rec.status === 'Izin' ? '#f1c40f' : '#e74c3c';
          html += `<p class="status-text" style="color:${warna}; font-weight:bold;">${esc(rec.keterangan)}</p></div>`;
        } else {
          html += `<p class="status-text" style="color:#2ecc71;">Hadir</p></div>`;
          if (bisaEdit) html += `<div><button class="btn-mini" style="background:#f0f2f5; color:#e74c3c;" onclick="bukaPopupUniversal('${esc(s.nama)}','${s.id}',${k},'Kebersihan','${jenis}')">Tidak Piket</button></div>`;
        }
        html += `</div>`;
      });
      cont.innerHTML = html;
    }

    /* ======================================================================
       7. KEAMANAN (FIX: Pelanggaran "Lainnya..." Di-isi Manual)
       ====================================================================== */
    function gantiFormKeamanan() {
      let j = document.getElementById('jenisKmn').value;
      document.getElementById('keamanan-izin').style.display = j === 'izin' ? 'block' : 'none';
      document.getElementById('keamanan-pelanggaran').style.display = j === 'pelanggaran' ? 'block' : 'none';
      document.getElementById('keamanan-rekap').style.display = j === 'rekap' ? 'block' : 'none';
      if (j === 'rekap') renderRekapPelanggaran('keamanan-rekap-list', document.getElementById('filterDivisiKeamanan').value);
    }

    let izinState = { kelas: null, santriTerpilih: null };
    function renderTabsIzin() {
      let html = '';
      [1, 2, 3, 4, 5].forEach(k => html += `<div class="kelas-tab ${izinState.kelas == k ? 'active' : ''}" onclick="pilihKelasIzin(${k})">Kelas ${k}</div>`);
      document.getElementById('kelas-tabs-izin').innerHTML = html;
    }
    function pilihKelasIzin(k) {
      izinState.kelas = k;
      izinState.santriTerpilih = null;
      renderTabsIzin();
      renderListIzin();
      document.getElementById('form-izin-aktif').style.display = 'none';
    }
    function renderListIzin() {
      let cont = document.getElementById('list-izin');
      if (izinState.kelas === null) { cont.innerHTML = '<p class="hint-empty">Pilih kelas terlebih dahulu</p>'; return; }
      let list = santriAktifByKelas(izinState.kelas);

      let q = (document.getElementById('search-izin')?.value || '').toLowerCase().trim();
      if (q) list = list.filter(s => s.nama.toLowerCase().includes(q));

      if (list.length === 0) { cont.innerHTML = '<p class="hint-empty">Santri tidak ditemukan / belum ada di kelas ini</p>'; return; }

      let bisaEdit = bisaEditDivisi('Keamanan');
      let bannerAkses = bisaEdit 
        ? `<div style="background:#EAF7EE; border:1px solid var(--green); padding:8px 12px; border-radius:8px; font-size:12px; color:#2F7D4C; margin-bottom:10px;">✏️ <b>Mode Input / Edit (Divisi Keamanan & Pimpinan)</b></div>`
        : `<div style="background:#FDF3E7; border:1px solid var(--yellow-deep); padding:8px 12px; border-radius:8px; font-size:12px; color:#8A5A1F; margin-bottom:10px;">🔒 <b>Mode Lihat (Rekapan Mode)</b> &bull; Hanya Divisi Keamanan & Pimpinan yang dapat membuat izin.</div>`;

      let html = bannerAkses;
      list.forEach(s => {
        if (bisaEdit) {
          html += `<div class="santri-card" style="cursor:pointer;" onclick="pilihSantriIzin('${s.id}','${esc(s.nama)}')">${fotoOrInisial(s.foto, s.nama)}<div class="santri-info"><h4>${esc(s.nama)}</h4><p>Ketuk untuk buat izin</p></div></div>`;
        } else {
          html += `<div class="santri-card">${fotoOrInisial(s.foto, s.nama)}<div class="santri-info"><h4>${esc(s.nama)}</h4><p style="color:var(--gray);">Santri Aktif</p></div></div>`;
        }
      });
      cont.innerHTML = html;
    }
    function pilihSantriIzin(id, nama) {
      if (!bisaEditDivisi('Keamanan')) { tampilAlert('Hanya Divisi Keamanan & Pimpinan yang dapat membuat izin!'); return; }
      izinState.santriTerpilih = { id, nama };
      document.getElementById('nama-santri-izin').innerText = 'Buat Izin: ' + nama;
      document.getElementById('form-izin-aktif').style.display = 'flex';
    }
    function simpanIzin() {
      if (!bisaEditDivisi('Keamanan')) { tampilAlert('Hanya Divisi Keamanan & Pimpinan yang dapat membuat izin!'); return; }
      let batas = document.getElementById('batasKembaliIzin').value;
      if (!batas) { tampilAlert('Isi batas waktu kembali!'); return; }
      if (!izinState.santriTerpilih) return;
      let izinBaru = { id: generateId('izin'), santriId: izinState.santriTerpilih.id, nama: izinState.santriTerpilih.nama, kelas: izinState.kelas, batasKembali: batas };
      dataIzinAktif.unshift(izinBaru);
      simpanDokumen('izinAktif', izinBaru.id, izinBaru);
      tampilAlert('Izin disimpan!');
      document.getElementById('batasKembaliIzin').value = '';
      document.getElementById('form-izin-aktif').style.display = 'none';
      renderDaftarIzinAktif();
    }
    function renderDaftarIzinAktif() {
      let cont = document.getElementById('daftar-izin-aktif');
      if (dataIzinAktif.length === 0) { cont.innerHTML = '<p class="hint-empty">Belum ada izin aktif</p>'; return; }
      let bisaEdit = bisaEditDivisi('Keamanan');
      let html = '';
      dataIzinAktif.forEach(iz => {
        let batasText = new Date(iz.batasKembali).toLocaleString('id-ID');
        html += `<div class="santri-card"><div class="santri-info" style="flex:1;"><h4>${esc(iz.nama)} <span style="font-size:11px; color:#7f8c8d;">(Kls ${esc(iz.kelas)})</span></h4><p>Batas kembali: ${esc(batasText)}</p></div>`;
        if (bisaEdit) {
          html += `<div style="display:flex; flex-direction:column; gap:5px;"><button class="btn-mini" style="background:#2ecc71; color:#fff;" onclick="izinSelesai('${iz.id}')">Kembali</button><button class="btn-mini" style="background:#e74c3c; color:#fff;" onclick="izinTerlambat('${iz.id}')">Terlambat</button></div>`;
        } else {
          html += `<span style="font-size:11px; color:#f1c40f; padding:3px 8px; background:var(--cream-card); border-radius:5px;">Izin Aktif</span>`;
        }
        html += `</div>`;
      });
      cont.innerHTML = html;
    }
    // FIX BUG LAMA: tombol "Kembali" & "Terlambat" di atas sebelumnya memanggil
    // fungsi yang belum pernah didefinisikan (izinSelesai/izinTerlambat), jadi
    // akan error saat diklik. Ditambahkan di sini.
    function izinSelesai(id) {
      let iz = dataIzinAktif.find(x => x.id === id);
      if (!iz) return;
      dataIzinAktif = dataIzinAktif.filter(x => x.id !== id);
      hapusDokumen('izinAktif', id);
      tampilAlert(`${iz.nama} telah kembali dari izin.`);
      renderDaftarIzinAktif();
    }
    async function izinTerlambat(id) {
      let iz = dataIzinAktif.find(x => x.id === id);
      if (!iz) return;
      let ok = await tampilKonfirmasi(`Tandai ${iz.nama} terlambat kembali dari izin? Ini akan dicatat sebagai pelanggaran.`);
      if (!ok) return;
      tambahPelanggaran(iz.nama, iz.kelas, 'Keamanan', 'Terlambat', 'Terlambat kembali dari izin (batas: ' + new Date(iz.batasKembali).toLocaleString('id-ID') + ')');
      dataIzinAktif = dataIzinAktif.filter(x => x.id !== id);
      hapusDokumen('izinAktif', id);
      renderDaftarIzinAktif();
    }

    let pelanggaranState = { kelas: null, santriTerpilih: null };
    function renderTabsPelanggaran() {
      let html = '';
      [1, 2, 3, 4, 5].forEach(k => html += `<div class="kelas-tab ${pelanggaranState.kelas == k ? 'active' : ''}" onclick="pilihKelasPelanggaran(${k})">Kelas ${k}</div>`);
      document.getElementById('kelas-tabs-pelanggaran').innerHTML = html;
    }
    function pilihKelasPelanggaran(k) {
      pelanggaranState.kelas = k;
      pelanggaranState.santriTerpilih = null;
      renderTabsPelanggaran();
      renderListPelanggaranPilih();
      document.getElementById('form-pelanggaran-aktif').style.display = 'none';
    }
    function renderListPelanggaranPilih() {
      let cont = document.getElementById('list-pelanggaran-pilih');
      if (pelanggaranState.kelas === null) { cont.innerHTML = '<p class="hint-empty">Pilih kelas terlebih dahulu</p>'; return; }
      let list = santriAktifByKelas(pelanggaranState.kelas);

      let q = (document.getElementById('search-pelanggaran')?.value || '').toLowerCase().trim();
      if (q) list = list.filter(s => s.nama.toLowerCase().includes(q));

      if (list.length === 0) { cont.innerHTML = '<p class="hint-empty">Santri tidak ditemukan / belum ada di kelas ini</p>'; return; }

      let bisaEdit = bisaEditDivisi('Keamanan');
      let bannerAkses = bisaEdit 
        ? `<div style="background:#EAF7EE; border:1px solid var(--green); padding:8px 12px; border-radius:8px; font-size:12px; color:#2F7D4C; margin-bottom:10px;">✏️ <b>Mode Input / Edit (Divisi Keamanan & Pimpinan)</b></div>`
        : `<div style="background:#FDF3E7; border:1px solid var(--yellow-deep); padding:8px 12px; border-radius:8px; font-size:12px; color:#8A5A1F; margin-bottom:10px;">🔒 <b>Mode Lihat (Rekapan Mode)</b> &bull; Hanya Divisi Keamanan & Pimpinan yang dapat mencatat pelanggaran.</div>`;

      let html = bannerAkses;
      list.forEach(s => {
        if (bisaEdit) {
          html += `<div class="santri-card" style="cursor:pointer;" onclick="pilihSantriPelanggaran('${s.id}','${esc(s.nama)}')">${fotoOrInisial(s.foto, s.nama)}<div class="santri-info"><h4>${esc(s.nama)}</h4><p>Ketuk untuk catat pelanggaran</p></div></div>`;
        } else {
          html += `<div class="santri-card">${fotoOrInisial(s.foto, s.nama)}<div class="santri-info"><h4>${esc(s.nama)}</h4><p style="color:var(--gray);">Santri Aktif</p></div></div>`;
        }
      });
      cont.innerHTML = html;
    }
    function pilihSantriPelanggaran(id, nama) {
      if (!bisaEditDivisi('Keamanan')) { tampilAlert('Hanya Divisi Keamanan & Pimpinan yang dapat mencatat pelanggaran!'); return; }
      pelanggaranState.santriTerpilih = { id, nama };
      document.getElementById('nama-santri-pelanggaran').innerText = 'Catat Pelanggaran: ' + nama;
      document.getElementById('form-pelanggaran-aktif').style.display = 'flex';
    }

    // FIX KEAMANAN: Tampilkan/Sembunyikan input manual untuk "Lainnya..."
    function togglePelanggaranLainnya() {
      let v = document.getElementById('jenisPelanggaranPilih').value;
      let inputEl = document.getElementById('inputPelanggaranLainnya');
      if (v === 'Lainnya' || v === 'Lainnya...') {
        inputEl.style.display = 'block';
        setTimeout(() => inputEl.focus(), 50);
      } else {
        inputEl.style.display = 'none';
      }
    }

    function simpanPelanggaranKeamanan() {
      if (!bisaEditDivisi('Keamanan')) { tampilAlert('Hanya Divisi Keamanan & Pimpinan yang dapat mencatat pelanggaran!'); return; }
      let jenis = document.getElementById('jenisPelanggaranPilih').value;
      if (jenis === '' || jenis === 'Pilih Pelanggaran...') { tampilAlert('Pilih jenis pelanggaran dulu!'); return; }
      if (!pelanggaranState.santriTerpilih) return;

      if (jenis === 'Lainnya' || jenis === 'Lainnya...') {
        let manualInput = document.getElementById('inputPelanggaranLainnya').value.trim();
        if (!manualInput) { tampilAlert('Silakan tulis nama pelanggarannya!'); return; }
        jenis = manualInput;
      }

      tambahPelanggaran(pelanggaranState.santriTerpilih.nama, pelanggaranState.kelas, 'Keamanan', jenis, jenis);
      tampilAlert('Masuk histori keamanan!');
      document.getElementById('inputPelanggaranLainnya').value = '';
      document.getElementById('inputPelanggaranLainnya').style.display = 'none';
      document.getElementById('jenisPelanggaranPilih').value = 'Pilih Pelanggaran...';
      document.getElementById('form-pelanggaran-aktif').style.display = 'none';
    }

    function renderRekapPelanggaran(containerId, filterDivisi) {
      let cont = document.getElementById(containerId);
      let list = dataPelanggaran;
      if (filterDivisi && filterDivisi !== 'Semua') list = list.filter(p => p.divisi === filterDivisi);

      let searchInputId = containerId === 'histori-list' ? 'search-histori' : 'search-rekap-pelanggaran';
      let q = (document.getElementById(searchInputId)?.value || '').toLowerCase().trim();
      if (q) {
        list = list.filter(p => p.nama.toLowerCase().includes(q) || p.keterangan.toLowerCase().includes(q) || p.divisi.toLowerCase().includes(q));
      }

      if (list.length === 0) { cont.innerHTML = '<p class="hint-empty">Tidak ada catatan ditemukan</p>'; return; }
      let html = '';
      list.forEach(p => {
        html += `<div class="santri-card" style="display:block;"><div style="display:flex; justify-content:space-between; align-items:flex-start;"><h4 style="color:var(--yellow-deep);">${esc(p.nama)} <span style="font-size:11px; color:var(--gray); font-weight:normal;">(Kls ${esc(p.kelas)})</span></h4><span class="badge-divisi">${esc(p.divisi)}</span></div><p style="font-size:13px; margin-top:4px; color:var(--black);">${esc(p.keterangan)}</p><p style="font-size:11px; color:var(--gray); margin-top:2px;">${esc(p.tanggal)}</p></div>`;
      });
      cont.innerHTML = html;
    }
    function filterHistori() {
      renderRekapPelanggaran('histori-list', document.getElementById('filterDivisiHistori').value);
    }

    /* ======================================================================
       8. KESEHATAN
       ====================================================================== */
    function simpanSakit() {
      if (!bisaEditDivisi('Rumah Tangga Pesantren')) { tampilAlert('Hanya Divisi Kesehatan (RTP) & Pimpinan yang dapat menambah data sakit!'); return; }
      let nama = document.getElementById('namaSakit').value.trim();
      let keluhan = document.getElementById('keluhanSakit').value.trim();
      if (nama === '' || keluhan === '') { tampilAlert('Isi nama dan keluhan dulu ya!'); return; }
      let baru = { id: generateId('skt'), nama, keluhan, sembuh: false };
      dataSakit.unshift(baru);
      simpanDokumen('sakit', baru.id, baru);
      document.getElementById('namaSakit').value = '';
      document.getElementById('keluhanSakit').value = '';
      renderDaftarSakit();
    }
    function renderDaftarSakit() {
      let cont = document.getElementById('daftar-sakit-container');
      let bisaEdit = bisaEditDivisi('Rumah Tangga Pesantren');
      let elWrap = document.getElementById('wrap-input-sakit');
      if (elWrap) elWrap.style.display = bisaEdit ? 'block' : 'none';

      let aktif = dataSakit.filter(d => !d.sembuh);

      let q = (document.getElementById('search-sakit')?.value || '').toLowerCase().trim();
      if (q) {
        aktif = aktif.filter(d => d.nama.toLowerCase().includes(q) || d.keluhan.toLowerCase().includes(q));
      }

      let bannerAkses = bisaEdit 
        ? `<div style="background:#EAF7EE; border:1px solid var(--green); padding:8px 12px; border-radius:8px; font-size:12px; color:#2F7D4C; margin-bottom:10px;">✏️ <b>Mode Input / Edit (Divisi Kesehatan & Pimpinan)</b></div>`
        : `<div style="background:#FDF3E7; border:1px solid var(--yellow-deep); padding:8px 12px; border-radius:8px; font-size:12px; color:#8A5A1F; margin-bottom:10px;">🔒 <b>Mode Lihat (Rekapan Mode)</b> &bull; Hanya Divisi Kesehatan & Pimpinan yang dapat mengubah.</div>`;

      if (aktif.length === 0) { cont.innerHTML = bannerAkses + '<p class="hint-empty">Tidak ada santri sakit ditemukan</p>'; return; }

      let html = bannerAkses;
      aktif.forEach(d => {
        html += `<div class="santri-card">${fotoOrInisial(null, d.nama)}<div class="santri-info" style="flex:1;"><h4>${esc(d.nama)}</h4><p>Sakit: ${esc(d.keluhan)}</p></div>`;
        if (bisaEdit) {
          html += `<button class="btn-sembuh" onclick="sembuhkan('${d.id}')">Sembuh</button>`;
        } else {
          html += `<span style="font-size:11px; color:var(--blue); padding:3px 8px; background:var(--cream-card); border-radius:5px;">Sakit</span>`;
        }
        html += `</div>`;
      });
      cont.innerHTML = html;
    }
    async function sembuhkan(id) {
      let ok = await tampilKonfirmasi('Yakin santri ini sudah sembuh?');
      if (ok) {
        let d = dataSakit.find(x => x.id === id);
        if (d) { d.sembuh = true; simpanDokumen('sakit', d.id, { sembuh: true }); }
        renderDaftarSakit();
      }
    }

    /* ======================================================================
       9. DATA SANTRI (Display Kamar Santri & SEARCH)
       ====================================================================== */
    let dataSantriState = { kelas: 1 };
    function renderTabsDataSantri() {
      let html = '';
      [1, 2, 3, 4, 5].forEach(k => html += `<div class="kelas-tab ${dataSantriState.kelas == k ? 'active' : ''}" onclick="pilihKelasDataSantri(${k})">Kelas ${k}</div>`);
      document.getElementById('kelas-tabs-data').innerHTML = html;
    }
    function pilihKelasDataSantri(k) {
      dataSantriState.kelas = k;
      renderTabsDataSantri();
      renderListDataSantri();
    }
    function renderListDataSantri() {
      let cont = document.getElementById('list-data-santri');
      let list = santriAktifByKelas(dataSantriState.kelas);

      let q = (document.getElementById('search-data-santri')?.value || '').toLowerCase().trim();
      if (q) {
        list = list.filter(s => s.nama.toLowerCase().includes(q) || (s.kamar && s.kamar.toLowerCase().includes(q)));
      }

      if (list.length === 0) { cont.innerHTML = '<p class="hint-empty">Santri / kamar tidak ditemukan di kelas ini</p>'; return; }
      let html = '';
      list.forEach(s => {
        let kamarText = s.kamar || s.nisn || '-';
        html += `<div class="santri-card">${fotoOrInisial(s.foto, s.nama)}<div class="santri-info" style="flex:1;"><h4 onclick="bukaEditBiodata('${s.id}')" style="color:var(--blue); text-decoration:underline; cursor:pointer;">${esc(s.nama)}</h4><p style="color:var(--yellow-deep); font-weight:500;">🏠 ${esc(kamarText)}</p></div>`;
        if (currentUser && currentUser.isAdmin) {
          html += `<div style="display:flex; flex-direction:column; gap:5px;"><button class="btn-mini" style="background:#3498db; color:#fff;" onclick="bukaEditKelas('${s.id}')">Ubah Kelas</button><button class="btn-mini" style="background:#e74c3c; color:#fff;" onclick="boyongSantri('${s.id}')">Boyong</button></div>`;
        } else {
          html += `<div style="margin-left:auto; background:var(--black); color:white; padding:4px 8px; border-radius:5px; font-size:11px;">Kls ${esc(s.kelas)}</div>`;
        }
        html += `</div>`;
      });
      cont.innerHTML = html;
    }
    let editKelasId = null;
    function bukaEditKelas(id) {
      editKelasId = id;
      let s = cariSantri(id);
      if (!s) return;
      document.getElementById('edit-kelas-nama').innerText = s.nama;
      document.getElementById('edit-kelas-select').value = s.kelas;
      document.getElementById('modal-edit-kelas').style.display = 'flex';
    }
    function tutupEditKelas() {
      document.getElementById('modal-edit-kelas').style.display = 'none';
      editKelasId = null;
    }
    function simpanEditKelas() {
      let s = cariSantri(editKelasId);
      if (s) {
        s.kelas = parseInt(document.getElementById('edit-kelas-select').value, 10);
        simpanDokumen('santri', s.id, { ...s, foto: '' });
      }
      tutupEditKelas();
      renderListDataSantri();
    }
    async function boyongSantri(id) {
      let s = cariSantri(id);
      if (!s) return;
      let ok = await tampilKonfirmasi(`Yakin ${s.nama} boyong (keluar) dari pondok?`);
      if (ok) {
        s.status = 'boyong';
        simpanDokumen('santri', s.id, { ...s, foto: '' });
        renderListDataSantri();
        updateTotalSantri();
      }
    }
    function bukaEditBiodata(id) {
      let s = cariSantri(id);
      if(!s) return;
      document.getElementById('edit-id').value = s.id;
      document.getElementById('edit-nama').value = s.nama || '';
      document.getElementById('edit-kamar').value = s.kamar || '';
      document.getElementById('edit-kelas').value = s.kelas || '1';
      document.getElementById('edit-alamat').value = s.alamat || '';
      document.getElementById('edit-ayah').value = s.ayah || '';
      document.getElementById('edit-ibu').value = s.ibu || '';
      document.getElementById('modal-edit-biodata').style.display = 'flex';
    }

    function simpanEditBiodata() {
      let id = document.getElementById('edit-id').value;
      let s = cariSantri(id);
      if(s) {
        s.nama = document.getElementById('edit-nama').value;
        s.kamar = document.getElementById('edit-kamar').value;
        s.kelas = parseInt(document.getElementById('edit-kelas').value, 10);
        s.alamat = document.getElementById('edit-alamat').value;
        s.ayah = document.getElementById('edit-ayah').value;
        s.ibu = document.getElementById('edit-ibu').value;
        simpanDokumen('santri', s.id, { ...s, foto: '' });
      }
      document.getElementById('modal-edit-biodata').style.display = 'none';
      renderListDataSantri();
      tampilAlert('Biodata santri berhasil diperbarui!');
    }

    /* ======================================================================
       10. INPUT DATA (FIX: Input Kamar Santri menggantikan NISN)
       ====================================================================== */
    function gantiFormInput() {
      let j = document.getElementById('jenisInput').value;
      document.getElementById('form-santri').style.display = j === 'santri' ? 'block' : 'none';
      document.getElementById('form-pengurus').style.display = j === 'pengurus' ? 'block' : 'none';
      document.getElementById('form-guru').style.display = j === 'guru' ? 'block' : 'none';
    }
    function bacaFoto(inputEl, callback) {
      let file = inputEl.files[0];
      if (!file) { callback(null); return; }
      let reader = new FileReader();
      reader.onload = e => callback(e.target.result);
      reader.onerror = () => { tampilAlert('Gagal membaca foto, coba file lain.'); callback(null); };
      reader.readAsDataURL(file);
    }
    function simpanInputSantri() {
      let nama = document.getElementById('inputNamaSantri').value.trim();
      let kamar = document.getElementById('inputKamarSantri').value;
      let kelas = document.getElementById('inputKelasSantri').value;
      let alamat = document.getElementById('inputAlamatSantri').value.trim();
      let ayah = document.getElementById('inputAyahSantri').value.trim();
      let pekerjaanAyah = document.getElementById('inputPekerjaanAyahSantri').value.trim();
      let ibu = document.getElementById('inputIbuSantri').value.trim();
      let pekerjaanIbu = document.getElementById('inputPekerjaanIbuSantri').value.trim();

      if (nama === '') { tampilAlert('Lengkapi nama santri!'); return; }

      let santriBaru = { id: generateId('s'), nama, kamar, kelas: parseInt(kelas, 10), alamat, ayah, pekerjaanAyah, ibu, pekerjaanIbu, foto: fotoSantriData, status: 'aktif' };
      dataSantri.push(santriBaru);
      simpanDokumen('santri', santriBaru.id, { ...santriBaru, foto: '' });
      tampilAlert(`Data santri bernama ${nama} (${kamar}) berhasil disimpan ke sistem!`);

      ['inputNamaSantri', 'inputAlamatSantri', 'inputAyahSantri', 'inputPekerjaanAyahSantri', 'inputIbuSantri', 'inputPekerjaanIbuSantri'].forEach(id => document.getElementById(id).value = '');
      fotoSantriData = null;
      document.getElementById('preview-foto-santri').style.display = 'none';
      document.getElementById('uploadFotoSantri').value = '';
      updateTotalSantri();
    }
    function toggleDivisiKedua() {
      document.getElementById('wrapDivisiKedua').style.display = document.getElementById('cekDivisiKedua').checked ? 'block' : 'none';
    }
    function simpanInputPengurus() {
      let nama = document.getElementById('inputNamaPengurus').value.trim();
      let kelas = document.getElementById('inputKelasPengurus').value;
      let divisi1 = document.getElementById('inputDivisi1').value;
      let divisi2 = document.getElementById('cekDivisiKedua').checked ? document.getElementById('inputDivisi2').value : '';
      let username = document.getElementById('inputUsernamePengurus').value.trim();
      let password = document.getElementById('inputPasswordPengurus').value.trim();

      if (nama === '' || username === '' || password === '') { tampilAlert('Lengkapi nama, username, dan password!'); return; }
      if (usernameSudahDipakai(username)) { tampilAlert('Username sudah dipakai, pilih yang lain!'); return; }

      let pengurusBaru = { id: generateId('p'), nama, kelas: parseInt(kelas, 10), divisi1, divisi2, username, password, foto: fotoPengurusData };
      dataPengurus.push(pengurusBaru);
      simpanDokumen('pengurus', pengurusBaru.id, { ...pengurusBaru, foto: '' });
      tampilAlert('Data Pengurus Disimpan!');

      ['inputNamaPengurus', 'inputUsernamePengurus', 'inputPasswordPengurus'].forEach(id => document.getElementById(id).value = '');
      document.getElementById('cekDivisiKedua').checked = false;
      document.getElementById('wrapDivisiKedua').style.display = 'none';
      fotoPengurusData = null;
      document.getElementById('preview-foto-pengurus').style.display = 'none';
      document.getElementById('uploadFotoPengurus').value = '';
      renderKelolaPengurus();
    }
    function simpanInputGuru() {
      let nama = document.getElementById('inputNamaGuru').value.trim();
      let mengajar = document.getElementById('inputMengajarGuru').value.trim();

      if (nama === '') { tampilAlert('Lengkapi nama ustadz/ustadzah!'); return; }

      let guruBaru = { id: generateId('g'), nama, mengajar, foto: fotoGuruData, status: 'aktif' };
      dataGuru.push(guruBaru);
      simpanDokumen('guru', guruBaru.id, { ...guruBaru, foto: '' });
      tampilAlert(`Data ustadz/ustadzah ${nama} berhasil disimpan ke sistem!`);

      document.getElementById('inputNamaGuru').value = '';
      document.getElementById('inputMengajarGuru').value = '';
      fotoGuruData = null;
      document.getElementById('preview-foto-guru').style.display = 'none';
      document.getElementById('uploadFotoGuru').value = '';
    }

    /* ======================================================================
       11. PENGATURAN: KELOLA PENGURUS & ADMIN
       ====================================================================== */
    function renderKelolaPengurus() {
      let cont = document.getElementById('list-kelola-pengurus');
      if (!cont) return;
      if (dataPengurus.length === 0) { cont.innerHTML = '<p class="hint-empty">Belum ada pengurus</p>'; return; }
      let html = '';
      dataPengurus.forEach(p => {
        let divisiText = p.divisi2 ? `${p.divisi1} & ${p.divisi2}` : p.divisi1;
        html += `<div class="santri-card">${fotoOrInisial(p.foto, p.nama)}<div class="santri-info" style="flex:1;"><h4>${esc(p.nama)}</h4><p>${esc(divisiText)}</p><p style="color:#95a5a6;">@${esc(p.username)}</p></div><div style="display:flex; flex-direction:column; gap:5px;"><button class="btn-mini" style="background:#3498db; color:#fff;" onclick="gantiPasswordPengurus('${p.id}')">Ganti Password</button><button class="btn-mini" style="background:#e74c3c; color:#fff;" onclick="keluarkanPengurus('${p.id}')">Keluarkan</button></div></div>`;
      });
      cont.innerHTML = html;
    }
    async function gantiPasswordPengurus(id) {
      let p = dataPengurus.find(x => x.id === id);
      if (!p) return;
      let baru = await tampilPrompt('Masukkan password baru untuk ' + p.nama + ':');
      if (baru === null) return;
      baru = baru.trim();
      if (baru === '') { tampilAlert('Password tidak boleh kosong!'); return; }
      p.password = baru;
      simpanDokumen('pengurus', p.id, { ...p, foto: '' });
      tampilAlert('Password berhasil diganti!');
    }
    async function keluarkanPengurus(id) {
      let p = dataPengurus.find(x => x.id === id);
      if (!p) return;
      let ok = await tampilKonfirmasi(`Yakin ingin mengeluarkan ${p.nama} dari kepengurusan?`);
      if (ok) {
        dataPengurus = dataPengurus.filter(x => x.id !== id);
        hapusDokumen('pengurus', p.id);
        renderKelolaPengurus();
      }
    }

    function renderKelolaAdmin() {
      let cont = document.getElementById('list-kelola-admin');
      if (!cont) return;
      let html = '';
      dataAdmin.forEach(a => {
        let bisaHapus = dataAdmin.length > 1;
        html += `<div class="santri-card"><div class="santri-foto">${esc(inisial(a.nama))}</div><div class="santri-info" style="flex:1;"><h4>${esc(a.nama)}</h4><p style="color:#95a5a6;">@${esc(a.username)}</p></div><div style="display:flex; flex-direction:column; gap:5px;"><button class="btn-mini" style="background:#3498db; color:#fff;" onclick="gantiPasswordAdmin('${a.id}')">Ganti Password</button>${bisaHapus ? `<button class="btn-mini" style="background:#e74c3c; color:#fff;" onclick="hapusAdmin('${a.id}')">Hapus</button>` : ''}</div></div>`;
      });
      cont.innerHTML = html;
    }
    function usernameSudahDipakai(username) {
      return dataAdmin.some(a => a.username === username) || dataPengurus.some(p => p.username === username);
    }
    async function tambahAdmin() {
      let nama = document.getElementById('inputNamaAdmin').value.trim();
      let username = document.getElementById('inputUsernameAdmin').value.trim();
      let password = document.getElementById('inputPasswordAdmin').value.trim();
      if (nama === '' || username === '' || password === '') { tampilAlert('Lengkapi nama, username, dan password admin baru!'); return; }
      if (usernameSudahDipakai(username)) { tampilAlert('Username sudah dipakai, pilih yang lain!'); return; }
      let adminBaru = { id: generateId('adm'), nama, username, password };
      dataAdmin.push(adminBaru);
      simpanDokumen('admin', adminBaru.id, adminBaru);
      document.getElementById('inputNamaAdmin').value = '';
      document.getElementById('inputUsernameAdmin').value = '';
      document.getElementById('inputPasswordAdmin').value = '';
      renderKelolaAdmin();
      tampilAlert('Admin baru berhasil ditambahkan!');
    }
    async function gantiPasswordAdmin(id) {
      let a = dataAdmin.find(x => x.id === id);
      if (!a) return;
      let baru = await tampilPrompt('Masukkan password baru untuk ' + a.nama + ':');
      if (baru === null) return;
      baru = baru.trim();
      if (baru === '') { tampilAlert('Password tidak boleh kosong!'); return; }
      a.password = baru;
      simpanDokumen('admin', a.id, a);
      tampilAlert('Password berhasil diganti!');
    }
    async function hapusAdmin(id) {
      if (dataAdmin.length <= 1) { tampilAlert('Minimal harus ada satu admin!'); return; }
      let a = dataAdmin.find(x => x.id === id);
      if (!a) return;
      let ok = await tampilKonfirmasi(`Yakin ingin menghapus admin ${a.nama}?`);
      if (ok) {
        dataAdmin = dataAdmin.filter(x => x.id !== id);
        hapusDokumen('admin', a.id);
        renderKelolaAdmin();
      }
    }

    /* ======================================================================
       12. INTEGRASI FIREBASE
       ====================================================================== */
    const firebaseConfig = {
      apiKey: "AIzaSyC-l_wUvBrKBsz5LZNHpRruVYkvBz4Q8cI",
      authDomain: "laporan-pengurus.firebaseapp.com",
      projectId: "laporan-pengurus",
      storageBucket: "laporan-pengurus.firebasestorage.app",
      messagingSenderId: "202586902910",
      appId: "1:202586902910:web:5ab8799f5090739bd4a32f",
      measurementId: "G-F3SSJ2V28D"
    };

    let db = null;
    let firebaseAktif = false;
    try {
      if (firebaseConfig.apiKey !== "GANTI_DENGAN_API_KEY" && typeof firebase !== 'undefined') {
        firebase.initializeApp(firebaseConfig);
        db = firebase.firestore();
        db.enablePersistence({ synchronizeTabs: true }).catch(err => console.log('Mode offline Firestore tidak aktif:', err));
        firebaseAktif = true;
      }
    } catch (e) { console.log('Firebase gagal diinisialisasi:', e); }

    function firebaseSudahDikonfigurasi() { return firebaseAktif; }

    async function muatDataDariFirestore() {
      if (!firebaseSudahDikonfigurasi()) return;
      try {
        const [admSnap, pgrSnap, sntSnap, skitSnap, plgSnap, izinSnap, apSnap, aiSnap, akSnap, gurSnap, agSnap] = await Promise.all([
          db.collection('admin').get(),
          db.collection('pengurus').get(),
          db.collection('santri').get(),
          db.collection('sakit').get(),
          db.collection('pelanggaran').get(),
          db.collection('izinAktif').get(),
          db.collection('absensiPendidikan').get(),
          db.collection('absensiIbadah').get(),
          db.collection('absensiKebersihan').get(),
          db.collection('guru').get(),
          db.collection('absensiGuruPendidikan').get()
        ]);
        if (!admSnap.empty) dataAdmin = admSnap.docs.map(d => d.data());
        dataPengurus = pgrSnap.docs.map(d => d.data());
        if (!sntSnap.empty) dataSantri = sntSnap.docs.map(d => ({ ...d.data(), kelas: parseInt(d.data().kelas, 10) }));
        dataSakit = skitSnap.docs.map(d => d.data());
        dataPelanggaran = plgSnap.docs.map(d => d.data()).sort((a, b) => (b.tanggalMs || 0) - (a.tanggalMs || 0));
        dataIzinAktif = izinSnap.docs.map(d => d.data());
        apSnap.docs.forEach(d => absensiPendidikan[d.id] = d.data());
        aiSnap.docs.forEach(d => absensiIbadah[d.id] = d.data());
        akSnap.docs.forEach(d => absensiKebersihan[d.id] = d.data());
        if (!gurSnap.empty) dataGuru = gurSnap.docs.map(d => d.data());
        agSnap.docs.forEach(d => absensiGuruPendidikan[d.id] = d.data());
      } catch (e) {
        console.log('Gagal memuat data dari Firebase, memakai data bawaan:', e);
      }
    }

    function simpanDokumen(koleksi, id, data) {
      if (!firebaseSudahDikonfigurasi()) return;
      db.collection(koleksi).doc(String(id)).set(data, { merge: true })
        .catch(err => console.log('Gagal simpan ke ' + koleksi + ':', err));
    }
    function hapusDokumen(koleksi, id) {
      if (!firebaseSudahDikonfigurasi()) return;
      db.collection(koleksi).doc(String(id)).delete()
        .catch(err => console.log('Gagal hapus dari ' + koleksi + ':', err));
    }
    function simpanStatusAbsensi(koleksi, key, data) {
      if (!firebaseSudahDikonfigurasi()) return;
      db.collection(koleksi).doc(key).set(data)
        .catch(err => console.log('Gagal simpan status ke ' + koleksi + ':', err));
    }
    function kirimAbsensiKeSheet(namaSantri, statusAbsen, namaDivisi) {
      if (!firebaseSudahDikonfigurasi()) return;
      db.collection('absensiLog').add({
        tanggal: new Date().toLocaleString('id-ID'),
        tanggalMs: Date.now(),
        nama: namaSantri,
        status: statusAbsen,
        divisi: namaDivisi
      }).catch(err => console.log('Gagal mencatat log absensi:', err));
    }

    /* ======================================================================
       13. INISIALISASI AWAL
       ====================================================================== */
    window.addEventListener('DOMContentLoaded', async () => {
      mulaiWaktuRealtime();
      let btn = document.getElementById('btnMasuk');
      let hint = document.getElementById('loginHint');
      history.replaceState({ layer: 'root' }, '');
      if (firebaseSudahDikonfigurasi()) {
        try {
          await Promise.race([
            muatDataDariFirestore(),
            new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 8000))
          ]);
        } catch (e) {
          console.log('Firebase tidak merespons dalam waktu wajar, lanjut dengan data bawaan:', e);
        }
      } else {
        hint.innerHTML = 'Mode Offline (Lokal)<br>Admin bawaan: <b>admin</b> / <b>admin123</b>';
      }

      if (cobaLoginOtomatis()) {
        masukKeDashboard();
      } else {
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.innerText = 'Masuk';
      }
    });
    
    function generateGambarRekap() {
      // FIX: laporan dibuat berdasarkan TANGGAL YANG DIPILIH pengguna (bisa hari ini,
      // besok, atau lusa) — bukan selalu tanggal hari ini — supaya jelas rekap
      // alfa/izin/sakit itu untuk hari apa, di semua divisi.
      let elTgl = document.getElementById('tanggalRekap');
      let tglVal = elTgl && elTgl.value ? elTgl.value : null;
      let now;
      if (tglVal) {
        let [ty, tm, td] = tglVal.split('-').map(x => parseInt(x, 10));
        now = new Date(ty, tm - 1, td);
      } else {
        now = new Date();
      }
      let yyyy = now.getFullYear();
      let mm = String(now.getMonth() + 1).padStart(2, '0');
      let dd = String(now.getDate()).padStart(2, '0');
      let todayStr = `D_${yyyy}-${mm}-${dd}`;
      
      let pendidikanList = [];
      let kebersihanList = [];
      let peribadatanList = [];
      let guruList = [];
      
      // FIX BUG: rentang tanggal dibatasi awal DAN akhir hari yang dipilih,
      // bukan ">= awal hari" saja (sebelumnya ikut menarik data hari-hari setelahnya).
      let todayStartMs = new Date(yyyy, now.getMonth(), now.getDate()).getTime();
      let todayEndMs = todayStartMs + 24 * 60 * 60 * 1000;
      let pelHariIni = dataPelanggaran.filter(p => p.tanggalMs >= todayStartMs && p.tanggalMs < todayEndMs);
      
      pelHariIni.forEach(p => {
        if (p.divisi === 'Pendidikan') pendidikanList.push(`• ${p.nama} (Kls ${p.kelas}) - ${p.keterangan}`);
        if (p.divisi === 'Peribadatan') peribadatanList.push(`• ${p.nama} (Kls ${p.kelas}) - ${p.keterangan}`);
        if (p.divisi === 'Kebersihan') kebersihanList.push(`• ${p.nama} (Kls ${p.kelas}) - ${p.keterangan}`);
      });
      
      Object.keys(absensiPendidikan).forEach(k => {
        if (k.startsWith(todayStr)) {
          let rec = absensiPendidikan[k];
          let santriId = k.split('_').pop();
          let sub = k.split('_')[2];
          let s = cariSantri(santriId);
          if (s && rec.status !== 'Alfa' && rec.status !== 'Hadir') {
             pendidikanList.push(`• ${s.nama} (Kls ${s.kelas}) - ${rec.status} (${sub})`);
          }
        }
      });
      
      Object.keys(absensiKebersihan).forEach(k => {
        if (k.startsWith(todayStr)) {
          let rec = absensiKebersihan[k];
          let santriId = k.split('_').pop();
          let sub = k.split('_')[2];
          let s = cariSantri(santriId);
          if (s) {
             kebersihanList.push(`• ${s.nama} (Kls ${s.kelas}) - ${rec.status} (${sub})`);
          }
        }
      });

      // Absen Ustadz/Ustadzah (Divisi Pendidikan) untuk tanggal yang dipilih
      Object.keys(absensiGuruPendidikan).forEach(k => {
        if (k.startsWith(`G_${yyyy}-${mm}-${dd}_`)) {
          let rec = absensiGuruPendidikan[k];
          let guruId = k.split('_').pop();
          let g = cariGuru(guruId);
          if (g && rec.status !== 'Hadir') {
            guruList.push(`• ${g.nama} (${g.mengajar || 'Pengajar'}) - ${rec.status}`);
          }
        }
      });
      
      pendidikanList = [...new Set(pendidikanList)];
      kebersihanList = [...new Set(kebersihanList)];
      peribadatanList = [...new Set(peribadatanList)];
      guruList = [...new Set(guruList)];
      
      let canvas = document.createElement('canvas');
      let ctx = canvas.getContext('2d');
      
      canvas.width = 800;
      let totalLines = pendidikanList.length + kebersihanList.length + peribadatanList.length + guruList.length;
      canvas.height = 580 + (totalLines * 35) + (totalLines === 0 ? 100 : 0);
      
      ctx.fillStyle = '#FFFBF2';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.fillStyle = '#1C1B1A';
      ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('REKAPITULASI HARIAN SANTRI', canvas.width / 2, 60);
      
      // BADGE TANGGAL & HARI — dibuat menonjol supaya jelas laporan ini untuk hari apa
      // (laporan sering dibuat untuk besok/lusa, bukan cuma hari ini).
      let namaHariTgl = now.toLocaleDateString('id-ID', { weekday: 'long' });
      let strTglAngka = now.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
      let strTgl = namaHariTgl + ', ' + strTglAngka;

      ctx.fillStyle = '#FFC845';
      let badgeW = 460, badgeH = 46, badgeX = canvas.width / 2 - badgeW / 2, badgeY = 82;
      ctx.beginPath();
      if (ctx.roundRect) { ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 23); } else { ctx.rect(badgeX, badgeY, badgeW, badgeH); }
      ctx.fill();
      ctx.fillStyle = '#1C1B1A';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('📅 Laporan untuk hari: ' + strTgl, canvas.width / 2, badgeY + 30);
      
      ctx.beginPath();
      ctx.moveTo(50, 160);
      ctx.lineTo(750, 160);
      ctx.strokeStyle = '#E8A93B';
      ctx.lineWidth = 4;
      ctx.stroke();
      
      let y = 210;
      ctx.textAlign = 'left';
      
      function drawDivisi(judul, dataArr, teksNihil) {
        ctx.fillStyle = '#E4572E';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText('📌 Divisi ' + judul, 60, y);
        y += 35;
        
        if (dataArr.length === 0) {
          ctx.fillStyle = '#4CAF6D';
          ctx.font = 'italic 20px sans-serif';
          ctx.fillText('   - ' + (teksNihil || 'Nihil (Semua Santri Disiplin)'), 60, y);
          y += 45;
        } else {
          ctx.fillStyle = '#1C1B1A';
          ctx.font = '20px sans-serif';
          dataArr.forEach(item => {
            ctx.fillText('   ' + item, 60, y);
            y += 35;
          });
          y += 10;
        }
      }
      
      drawDivisi('Pendidikan - Santri (Alfa/Izin/Sakit)', pendidikanList);
      drawDivisi('Pendidikan - Ustadz/Ustadzah (Sakit/Izin/Alfa Mengajar)', guruList, 'Nihil (Semua Ustadz/Ustadzah Hadir Mengajar)');
      drawDivisi('Kebersihan (Tidak Piket/Roan)', kebersihanList);
      drawDivisi('Peribadatan (Tidak Sholat/Masbuk dll)', peribadatanList);
      
      y += 30;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#8A8578';
      ctx.font = '16px sans-serif';
      ctx.fillText('Dibuat otomatis oleh Sistem Dalail | ' + new Date().toLocaleString('id-ID'), canvas.width / 2, y);
      
      let link = document.createElement('a');
      link.download = 'Rekap_' + strTgl.replace(/ /g, '_').replace(/,/g, '') + '.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  </script>
  <script>
    // Daftarkan service worker (syarat PWA installable). Dibungkus try/catch
    // dan pengecekan dukungan browser supaya tidak mengganggu kalau gagal.
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch((err) => {
          console.log('Gagal mendaftarkan service worker:', err);
        });
      });
    }
  </script>
</body>
</html>
