import type { CategoryLayerId, FasilitasKategori, GeometryLayerId, LayerId } from "@/types/geo";
import type { PathOptions } from "leaflet";

/** 12 warna berbeda untuk tiap RT — desaturasi ±10% agar tak bentrok dengan chrome mono */
export const RT_COLORS: string[] = [
  "#d9585f", // RT 1  – merah
  "#4fae6e", // RT 2  – hijau
  "#d9c14a", // RT 3  – kuning
  "#5f7cc9", // RT 4  – biru
  "#dc8a52", // RT 5  – oranye
  "#9450a8", // RT 6  – ungu
  "#5fbece", // RT 7  – cyan
  "#c65aa8", // RT 8  – magenta
  "#8fbe54", // RT 9  – lime
  "#c99ba8", // RT 10 – pink
  "#5f9aa0", // RT 11 – teal
  "#a99bc9", // RT 12 – lavender
];

/** Ambil warna untuk RT tertentu (1-indexed). Fallback ke warna default RT. */
export function getRTColor(rtNumber: number): { fill: string; border: string } {
  const idx = rtNumber - 1;
  if (idx >= 0 && idx < RT_COLORS.length) {
    const base = RT_COLORS[idx];
    return { fill: base, border: base };
  }
  // Fallback
  return { fill: "#a78bfa", border: "#7c3aed" };
}

export interface GeometryLayerMeta {
  id: GeometryLayerId;
  label: string;
  kind: "geometry";
  defaultOn: boolean;
  pane: string;
  zIndex: number;
  style: PathOptions;
  legend: {
    type: "polygon" | "line";
    color: string;
    fillColor?: string;
  };
}

export interface CategoryLayerMeta {
  id: CategoryLayerId;
  label: string;
  kind: "category";
  kategori: FasilitasKategori;
  defaultOn: boolean;
  color: string;
}

export type LayerMeta = GeometryLayerMeta | CategoryLayerMeta;

export const GEOMETRY_LAYERS: GeometryLayerMeta[] = [
  {
    id: "desa",
    label: "Desa / Pekon",
    kind: "geometry",
    defaultOn: true,
    pane: "desaPane",
    zIndex: 410,
    style: {
      color: "#ff0808",
      weight: 1.1,
      fillColor: "#ffffff",
      fillOpacity: 0.04,
      opacity: 0.75,
    },
    legend: { type: "polygon", color: "#ffd119", fillColor: "#86efad00" },
  },
  {
    id: "dusun",
    label: "Dusun",
    kind: "geometry",
    defaultOn: true,
    pane: "dusunPane",
    zIndex: 420,
    style: {
      color: "#0f766e",
      weight: 2,
      dashArray: "6 4",
      fillColor: "#14b8a6",
      fillOpacity: 0.12,
      opacity: 0.9,
    },
    legend: { type: "polygon", color: "#0f766e", fillColor: "#5eead4" },
  },
  {
    id: "rt",
    label: "Batas RT",
    kind: "geometry",
    defaultOn: true,
    pane: "rtPane",
    zIndex: 425,
    style: {
      color: "#7c3aed",
      weight: 1.4,
      dashArray: "3 3",
      fillColor: "#a78bfa",
      fillOpacity: 0.12,
      opacity: 0.95,
    },
    legend: { type: "polygon", color: "#7c3aed", fillColor: "#c4b5fd" },
  },
  {
    id: "sungai",
    label: "Sungai",
    kind: "geometry",
    defaultOn: true,
    pane: "sungaiPane",
    zIndex: 430,
    style: {
      color: "#0284c7",
      weight: 3,
      opacity: 0.9,
    },
    legend: { type: "line", color: "#0284c7" },
  },
  {
    id: "jalan",
    label: "Jalan",
    kind: "geometry",
    defaultOn: true,
    pane: "jalanPane",
    zIndex: 440,
    style: {
      color: "#adaba97e",
      weight: 3.5,
      opacity: 0.95,
    },
    legend: { type: "line", color: "#adaba97e" },
  },
  {
    id: "fasilitas",
    label: "Fasilitas",
    kind: "geometry",
    defaultOn: true,
    pane: "fasilitasPane",
    // Above default markerPane (600) so facilities stay interactive/on top
    zIndex: 650,
    style: {},
    legend: { type: "polygon", color: "#16a34a", fillColor: "#86efac" },
  },
];

export const CATEGORY_LAYERS: CategoryLayerMeta[] = [
  { id: "kantor_desa", label: "Kantor Desa", kind: "category", kategori: "kantor_desa", defaultOn: true, color: "#15803d" },
  { id: "masjid", label: "Masjid", kind: "category", kategori: "masjid", defaultOn: true, color: "#0d9488" },
  { id: "sekolah", label: "Sekolah", kind: "category", kategori: "sekolah", defaultOn: true, color: "#2563eb" },
  { id: "puskesmas", label: "Puskesmas", kind: "category", kategori: "puskesmas", defaultOn: true, color: "#db2777" },
  { id: "umkm", label: "UMKM", kind: "category", kategori: "umkm", defaultOn: true, color: "#ea580c" },
  { id: "lapangan", label: "Lapangan", kind: "category", kategori: "lapangan", defaultOn: true, color: "#65a30d" },
  { id: "tpu", label: "TPU", kind: "category", kategori: "tpu", defaultOn: true, color: "#57534e" },
  { id: "jembatan", label: "Jembatan", kind: "category", kategori: "jembatan", defaultOn: true, color: "#7c3aed" },
  { id: "fasilitas_umum", label: "Fasilitas Umum", kind: "category", kategori: "fasilitas_umum", defaultOn: true, color: "#0891b2" },
];

export const SIDEBAR_LAYER_ORDER: LayerId[] = [
  "desa",
  "dusun",
  "rt",
  "jalan",
  "sungai",
  "fasilitas",
  "umkm",
  "sekolah",
  "masjid",
  "puskesmas",
];

export function getDefaultVisibility(): Record<LayerId, boolean> {
  const visibility = {} as Record<LayerId, boolean>;

  for (const layer of GEOMETRY_LAYERS) {
    visibility[layer.id] = layer.defaultOn;
  }

  for (const layer of CATEGORY_LAYERS) {
    visibility[layer.id] = layer.defaultOn;
  }

  return visibility;
}

export function getGeometryLayer(id: GeometryLayerId): GeometryLayerMeta {
  const layer = GEOMETRY_LAYERS.find((item) => item.id === id);
  if (!layer) {
    throw new Error(`Unknown geometry layer: ${id}`);
  }
  return layer;
}

export function getCategoryMeta(kategori: FasilitasKategori): CategoryLayerMeta {
  const layer = CATEGORY_LAYERS.find((item) => item.kategori === kategori);
  if (!layer) {
    throw new Error(`Unknown category: ${kategori}`);
  }
  return layer;
}

export const FILTER_OPTIONS: Array<{ id: "semua" | FasilitasKategori; label: string }> = [
  { id: "semua", label: "Semua" },
  { id: "masjid", label: "Masjid" },
  { id: "umkm", label: "UMKM" },
  { id: "sekolah", label: "Sekolah" },
  { id: "puskesmas", label: "Puskesmas" },
  { id: "kantor_desa", label: "Kantor Desa" },
  { id: "lapangan", label: "Lapangan" },
  { id: "tpu", label: "TPU" },
  { id: "jembatan", label: "Jembatan" },
  { id: "fasilitas_umum", label: "Fasilitas Umum" },
];
