# PRD.md

# Sistem Informasi Geografis (SIG) Desa Sukamulya

## 1. Project Overview

### Project Name
SIG Desa Sukamulya (WebGIS Desa)

### Objective

Membangun Website Sistem Informasi Geografis (SIG) Desa Sukamulya berbasis web yang menampilkan informasi spasial desa secara interaktif.

Website digunakan sebagai media informasi desa sekaligus visualisasi data geografis yang mudah digunakan oleh masyarakat maupun pemerintah desa.

Website harus ringan, modern, responsive, dan dapat dihosting secara gratis menggunakan Vercel.

---

# 2. Goals

- Menampilkan batas administrasi Desa Sukamulya.
- Menampilkan batas dusun.
- Menampilkan fasilitas umum.
- Menampilkan UMKM.
- Menampilkan jalan.
- Menampilkan sungai.
- Mendukung berbagai pilihan basemap.
- Mendukung filter data.
- Mendukung toggle layer.
- Menampilkan popup informasi.
- Memiliki UI modern seperti Google Maps.

---

# 3. Non Goals

Versi pertama TIDAK mencakup:

- Login
- Dashboard Admin
- Edit data melalui website
- Database PostGIS
- GeoServer
- API eksternal
- Upload data dari website

Semua data berasal dari file GeoJSON hasil export QGIS.

---

# 4. Technology Stack

Framework

- Next.js (App Router)
- React
- TypeScript

Map Library

- React Leaflet
- Leaflet

Deployment

- Vercel

Data Format

- GeoJSON

GIS Software

- QGIS

---

# 5. Project Architecture

QGIS

↓

Export GeoJSON

↓

Next.js

↓

React Leaflet

↓

Website

Tidak menggunakan backend database.

Semua GeoJSON dibaca langsung oleh frontend.

---

# 6. Folder Structure

/app

/components

/components/map

/components/sidebar

/components/filter

/components/search

/components/popup

/components/layout

/public

/public/data

/desa.geojson

/dusun.geojson

/jalan.geojson

/sungai.geojson

/fasilitas.geojson

/icons

/types

/lib

/utils

/styles

---

# 7. GeoJSON Layers

Layer yang harus didukung:

- Desa
- Dusun
- Jalan
- Sungai
- Fasilitas
- UMKM
- Sekolah
- Masjid
- Posyandu

Semua layer dapat diaktifkan dan dinonaktifkan.

---

# 8. Basemap

Website harus menyediakan pilihan basemap.

Minimal:

- Esri World Imagery
- Esri Streets
- OpenStreetMap
- Carto Light
- Carto Dark

User dapat berpindah antar basemap tanpa reload halaman.

---

# 9. Sidebar

Sidebar berada di sisi kiri.

Sidebar dapat di-collapse.

Isi Sidebar:

## Layer

☑ Batas Desa

☑ Dusun

☑ Jalan

☑ Sungai

☑ Fasilitas

☑ UMKM

☑ Sekolah

☑ Masjid

☑ Posyandu

---

## Basemap

○ Satellite

○ Street

○ Light

○ Dark

○ OpenStreetMap

---

## Search

Search lokasi.

Mencari berdasarkan:

- Nama fasilitas
- Nama dusun
- Nama jalan

---

## Filter

Filter berdasarkan kategori.

Contoh:

Kategori

Semua

Masjid

UMKM

Sekolah

Posyandu

---

# 10. Popup

Ketika marker diklik tampilkan:

Nama

Kategori

Dusun

Deskripsi

Foto (opsional)

Koordinat (opsional)

---

# 11. Layer Behavior

Semua layer dapat diaktifkan maupun dimatikan.

Layer menggunakan urutan:

Basemap

↓

Mask

↓

Desa

↓

Dusun

↓

Sungai

↓

Jalan

↓

Fasilitas

---

# 12. Map Behavior

Saat website dibuka:

- Zoom otomatis ke Desa Sukamulya.
- Fit Bounds sesuai polygon desa.
- Tidak perlu menampilkan seluruh Indonesia.
- Fokus hanya pada area desa.

---

# 13. Polygon Mask

Area di luar Desa Sukamulya dibuat:

- Putih transparan

atau

- Abu-abu transparan

Tujuannya agar fokus pengguna hanya pada wilayah desa.

---

# 14. Marker Categories

Kategori marker:

- Kantor Desa
- Masjid
- Sekolah
- Posyandu
- UMKM
- Lapangan
- TPU
- Jembatan
- Fasilitas Umum

Setiap kategori memiliki icon berbeda.

---

# 15. Search

Search harus dapat:

- Zoom ke marker
- Membuka popup
- Highlight marker

---

# 16. Legend

Legend mengikuti layer aktif.

Legend tidak perlu menampilkan basemap.

---

# 17. Responsive

Harus mendukung:

Desktop

Tablet

Mobile

Sidebar berubah menjadi drawer pada mobile.

---

# 18. UI Style

Menggunakan desain modern.

Inspirasi:

Google Maps

ArcGIS Dashboard

Mapbox

Leaflet modern UI

Dominan:

Hijau

Putih

Abu-abu

Rounded Card

Soft Shadow

Glassmorphism ringan.

---

# 19. Performance

Target:

Load < 3 detik.

Semua layer di-load secara lazy.

GeoJSON dipisahkan per layer.

Tidak menggunakan library yang berat.

---

# 20. Future Features

Tidak diimplementasikan pada versi pertama.

Roadmap:

- Dashboard Admin
- Login
- Edit GeoJSON
- Database PostgreSQL
- PostGIS
- GeoServer
- Routing
- Statistik Desa
- Heatmap
- Chart Penduduk
- Upload Foto
- CRUD Fasilitas
- Multi Desa

---

# 21. Coding Standards

Gunakan:

TypeScript.

Functional Component.

Reusable Component.

Clean Architecture.

Folder Based.

Tidak menggunakan any.

Gunakan React Hooks.

---

# 22. Deliverables

Versi pertama harus menghasilkan:

✔ Halaman Home

✔ Halaman Peta

✔ Sidebar

✔ Basemap Switcher

✔ Toggle Layer

✔ Search

✔ Filter

✔ Popup

✔ Polygon Desa

✔ Polygon Dusun

✔ Marker Fasilitas

✔ Responsive

✔ Deploy Vercel

---

# 23. Data Source

Semua data berasal dari:

QGIS

↓

Export GeoJSON

↓

Website

Tidak ada database.

Tidak ada API.

Semua data bersifat statis.

---

# 24. Success Criteria

Website berhasil apabila:

- Semua layer dapat ditampilkan.
- Semua layer dapat di-toggle.
- Basemap dapat diganti.
- Search berjalan.
- Popup tampil.
- Website responsive.
- Website dapat diakses melalui Vercel.
- Mudah dikembangkan pada versi berikutnya.
