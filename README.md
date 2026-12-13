# SIG Desa Sukamulya

Website **Sistem Informasi Geografis (WebGIS)** Desa Sukamulya berbasis Next.js + React Leaflet.

Menampilkan batas desa/dusun, jalan, sungai, dan fasilitas (multi-kategori) secara interaktif — basemap switcher, toggle layer, search, filter, popup, polygon mask, dan UI modern.

## Fitur v1

- Peta full-screen (root URL langsung ke peta)
- Layer: Desa, Dusun, Jalan, Sungai, Fasilitas
- Filter/toggle kategori: UMKM, Sekolah, Masjid, Posyandu, dll.
- Basemap: Satellite (Esri), Street (Esri), OSM, Carto Light, Carto Dark
- Search lokasi (fasilitas, dusun, jalan) + flyTo + popup
- Polygon mask di luar wilayah desa
- Legend dinamis
- Responsive (sidebar desktop, drawer mobile)

## Stack

- Next.js (App Router) + React + TypeScript
- Tailwind CSS v4
- Leaflet + React Leaflet
- Data: GeoJSON statis di `/public/data`
- Deploy target: Vercel

## Menjalankan lokal

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

```bash
npm run build
npm start
```

## Struktur data GeoJSON

Letakkan file di `public/data/`:

| File | Geometry | Properties wajib |
|------|----------|------------------|
| `desa.geojson` | Polygon / MultiPolygon | `NAMOBJ` (label pecon/desa sekitar) |
| `BatasSukamulya.geojson` | Polygon / MultiPolygon | `NAMOBJ` / `WADMKD` (batas fokus + lubang mask) |
| `BatasRT/RT1.geojson`, …, `RT12.geojson` | Polygon / MultiPolygon | `fid` (auto-label `RT 1, 2, …`); opsional `nama`, `rt`, `dusun` |
| `dusun.geojson` | Polygon / MultiPolygon | `nama`, opsional `kode` |
| `jalan.geojson` | LineString / MultiLineString | opsional `nama` / `jenis` / `fid` (tanpa `nama` → label otomatis `Jalan {fid}`) |
| `sungai.geojson` | LineString / MultiLineString | `nama` |
| `fasilitas.geojson` | Point | `nama`, `kategori`, opsional `dusun`, `deskripsi`, `foto` |

### Nilai `kategori` fasilitas

```
kantor_desa | masjid | sekolah | posyandu | umkm | lapangan | tpu | jembatan | fasilitas_umum
```

### Contoh feature fasilitas

```json
{
  "type": "Feature",
  "properties": {
    "nama": "Masjid Al-Ikhlas",
    "kategori": "masjid",
    "dusun": "Dusun Krajan",
    "deskripsi": "Masjid utama desa"
  },
  "geometry": {
    "type": "Point",
    "coordinates": [106.7138, -6.3218]
  }
}
```

> **Catatan:** data di repo saat ini adalah **dummy** (koordinat fiktif). Ganti file GeoJSON hasil export QGIS dengan **nama field yang sama** — kode tidak perlu diubah. Peta akan auto `fitBounds` ke polygon desa.

## Export dari QGIS

1. Pastikan layer dalam CRS **WGS 84 (EPSG:4326)**.
2. Klik kanan layer → **Export → Save Features As…**
3. Format: **GeoJSON**
4. Simpan ke `public/data/` (untuk batas desa gunakan nama `BatasSukamulya.geojson`).
5. Samakan nama kolom atribut (`WADMKD`/`NAMOBJ`/`nama`, `kategori`, dll.) atau rename di QGIS sebelum export.

## Deploy ke Vercel

1. Push repo ke GitHub/GitLab.
2. Import project di [Vercel](https://vercel.com).
3. Framework preset: **Next.js** (otomatis).
4. Deploy.

Atau CLI:

```bash
npx vercel
```

## Struktur folder

```
app/                 # App Router (layout, page, globals)
components/
  layout/            # AppShell
  map/               # MapView, layers, mask, markers
  sidebar/           # Layer + basemap panels
  search/ filter/ popup/ legend/
context/             # MapProvider state
lib/                 # basemaps, layers, icons, loaders
types/               # TypeScript types
utils/               # map helpers
public/data/         # GeoJSON
```

## Panduan style (letak file)

Gunakan bagian ini saat ingin mengganti warna / tampilan peta dan UI.

### Ringkasan cepat

| Mau ubah… | File | Cari / ubah |
|-----------|------|-------------|
| **Mask luar** (warna/opacity area di luar Sukamulya) | `components/map/MapView.tsx` | `style={{ fillColor, fillOpacity }}` pada `<DesaMask />` |
| Default mask (jika prop style kosong) | `components/map/DesaMask.tsx` | `fillColor` / `fillOpacity` |
| **Garis pecon sekitar** (`desa.geojson`) | `components/map/GeoJsonLayers.tsx` | fungsi `desaStyle()` → return pecon |
| **Outline Sukamulya** (`BatasSukamulya.geojson`) | `components/map/GeoJsonLayers.tsx` | style layer `batas-sukamulya` |
| Default pecon + **warna legenda** | `lib/layers.ts` | entry `id: "desa"` (`style` + `legend`) |
| **Dusun / jalan / sungai** | `lib/layers.ts` | `GEOMETRY_LAYERS` |
| **Warna marker** per kategori | `lib/layers.ts` | `CATEGORY_LAYERS` → `color` |
| **Emoji marker** | `lib/icons.ts` | `MARKER_VISUALS` |
| Bentuk/ukuran marker | `lib/icons.ts` | `createMarkerHtml()` |
| **Basemap** (tile URL / default) | `lib/basemaps.ts` | `BASEMAPS`, `DEFAULT_BASEMAP` |
| Preview basemap di sidebar | `components/sidebar/BasemapPanel.tsx` | object `PREVIEW` |
| Warna sidebar / tombol / filter | `components/sidebar/*`, `filter/*`, `search/*` | class Tailwind (`emerald-*`, `slate-*`) |
| Zoom control, popup CSS | `app/globals.css` | `.leaflet-*`, `.sukamulya-popup` |
| Urutan layer (z-index pane) | `components/map/MapPanes.tsx` | array `PANES` |

### 1. Mask luar desa fokus

Mask = area **di luar** Batas Sukamulya (putih semi-transparan). Lubang mask = polygon dari `BatasSukamulya.geojson`.

**Paling mudah diganti** di `components/map/MapView.tsx`:

```tsx
<DesaMask
  feature={focusDesaFeature}
  visible={Boolean(focusDesaFeature && visibility.desa)}
  style={{ fillColor: "#ffffff", fillOpacity: 0.62 }}
/>
```

| Properti | Arti | Contoh |
|----------|------|--------|
| `fillColor` | Warna mask | `"#ffffff"` putih, `"#64748b"` abu |
| `fillOpacity` | Kegelapan 0–1 | `0.4` lebih transparan, `0.75` lebih pekat |

Fallback default ada di `components/map/DesaMask.tsx` (`#ffffff` / `0.62`).

### 2. Batas pecon / desa sekitar

Style pecon di peta di-**override** di `components/map/GeoJsonLayers.tsx` → `desaStyle()`:

- **Sukamulya** (di dalam `desa.geojson`): hijau tegas (`#166534`, weight `3.5`)
- **Pecon sekitar**: abu (`#64748b`, weight `1.1`)

Config cadangan + legenda: `lib/layers.ts` → `id: "desa"`.

> Nama pecon (`NAMOBJ`) tampil lewat **klik polygon → popup**, bukan label permanen (demi performa).

### 3. Outline Batas Sukamulya

Layer kedua di `GeoJsonLayers.tsx` (key `batas-sukamulya`), style inline:

```ts
color: "#166534"
weight: 3.5
fillColor: "#22c55e"
fillOpacity: 0.06
```

### 4. Layer dusun, jalan, sungai

Semua di `lib/layers.ts` → `GEOMETRY_LAYERS`:

| Layer | Properti style umum |
|-------|---------------------|
| Dusun | `color`, `dashArray`, `fillColor`, `fillOpacity` |
| Sungai | `color`, `weight`, `opacity` |
| Jalan | `color`, `weight`, `opacity` |

Dipakai otomatis lewat `dusunMeta.style` / `sungaiMeta.style` / `jalanMeta.style` di `GeoJsonLayers.tsx`.

### 5. Marker fasilitas

| Yang diganti | File |
|--------------|------|
| Warna per kategori | `lib/layers.ts` → `CATEGORY_LAYERS` → `color` |
| Emoji | `lib/icons.ts` → `MARKER_VISUALS` |
| Ukuran / shadow HTML | `lib/icons.ts` → `createMarkerHtml()` |

### 6. Basemap

- Daftar tile + default: `lib/basemaps.ts`
- UI pilihan + preview gradien: `components/sidebar/BasemapPanel.tsx`

### 7. UI website (sidebar, search, filter, legend)

Warna & layout memakai **Tailwind** di komponen:

| Bagian | File |
|--------|------|
| Layout shell | `components/layout/AppShell.tsx` |
| Sidebar | `components/sidebar/Sidebar.tsx` |
| Toggle layer | `components/sidebar/LayerPanel.tsx` |
| Basemap panel | `components/sidebar/BasemapPanel.tsx` |
| Search | `components/search/SearchBox.tsx` |
| Filter kategori | `components/filter/CategoryFilter.tsx` |
| Legend | `components/legend/MapLegend.tsx` |
| Popup fasilitas | `components/popup/FeaturePopup.tsx` |

Dominan: `emerald` / `green` / `slate` (tema desa).

### 8. CSS global Leaflet

`app/globals.css`:

| Selector | Fungsi |
|----------|--------|
| `.leaflet-container` | Full-bleed peta |
| `.leaflet-control-zoom` | Tombol zoom |
| `.sukamulya-popup ...` | Popup rounded + shadow |
| `.fasilitas-marker` | Hilangkan border default marker |

Popup pecon/dusun/jalan: HTML di `bindSimplePopup()` dalam `GeoJsonLayers.tsx`.

### 9. Urutan layer (pane z-index)

`components/map/MapPanes.tsx`:

```
mask (400) → desa (410) → dusun (420) → sungai (430) → jalan (440) → fasilitas (650)
```

### Arti properti style Leaflet (path)

| Properti | Fungsi |
|----------|--------|
| `color` | Warna garis (stroke) |
| `weight` | Tebal garis (px) |
| `opacity` | Transparansi garis |
| `fillColor` | Warna isi polygon |
| `fillOpacity` | Transparansi isi |
| `dashArray` | Garis putus-putus (mis. `"6 4"`) |
| `stroke: false` | Tanpa garis (dipakai mask) |

## Di luar scope v1

Login, admin dashboard, edit data, PostGIS, GeoServer, API, upload, routing, statistik.

## Lisensi

Proyek KKN / penggunaan desa — sesuaikan sesuai kebutuhan tim.
