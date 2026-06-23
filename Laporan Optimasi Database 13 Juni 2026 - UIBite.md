  Laporan Optimasi Database — UIBite

  Tanggal: 13 Juni 2026
  Dikerjakan oleh: Rendy Dendimara
  Scope: Backend Database (MongoDB)

  ---
  Latar Belakang
  
  Dilakukan serangkaian perbaikan dan optimasi pada database backend UIBite untuk meningkatkan performa query, memperbaiki bug data, dan menyiapkan infrastruktur untuk fitur AI yang sedang dikembangkan.

  ---
  Yang Dikerjakan
  
  1. Perbaikan Bug — Timestamp createdAt

  Ditemukan bug di 11 model yang menyebabkan semua dokumen dalam satu sesi server memiliki timestamp yang sama. Bug ini diperbaiki agar setiap record memiliki waktu pembuatan yang akurat.

  2. Penambahan Database Index

  Ditambahkan index pada collection utama untuk mempercepat query yang paling sering diakses:
  - User — pencarian berdasarkan token autentikasi
  - App — filter berdasarkan kategori, subcategory, dan pencarian teks (menggantikan regex yang lambat)
  - Screen — query screens per aplikasi
  - AppView — analytics pengunjung dan time-range report

  3. Optimasi Auth Middleware

  Setiap request ke API melewati proses autentikasi. Proses ini dioptimasi agar:
  - Hanya mengambil field yang diperlukan (bukan seluruh data user)
  - Operasi update dilakukan secara parsial, bukan full-write 
  
  4. Penambahan Field untuk Fitur AI

  Ditambahkan field baru pada schema untuk mendukung fitur AI yang sedang dikembangkan:
  - Analisis UX & pola desain per screen
  - Competitor analysis per aplikasi
  - Kategorisasi flow per modul
  - Tracking unique visitor

  ---
  Dampak
  
  ┌───────────────────┬───────────────────────────────────────────┬──────────────────────────────┐
  │       Area        │                  Sebelum                  │           Sesudah            │
  ├───────────────────┼───────────────────────────────────────────┼──────────────────────────────┤
  │ Search aplikasi   │ Regex scan seluruh collection             │ Text index, jauh lebih cepat │
  ├───────────────────┼───────────────────────────────────────────┼──────────────────────────────┤
  │ Auth per request  │ Load + write full dokumen                 │ Load & write minimal         │
  ├───────────────────┼───────────────────────────────────────────┼──────────────────────────────┤
  │ Data timestamp    │ Semua record satu uptime = timestamp sama │ Timestamp akurat per record  │
  ├───────────────────┼───────────────────────────────────────────┼──────────────────────────────┤
  │ Kesiapan fitur AI │ Schema belum ada                          │ Field sudah tersedia         │
  └───────────────────┴───────────────────────────────────────────┴──────────────────────────────┘