import type { Feature, FeatureCollection, LineString, MultiLineString, MultiPolygon, Point, Polygon } from "geojson";

export type FasilitasKategori =
  | "kantor_desa"
  | "masjid"
  | "sekolah"
  | "puskesmas"
  | "umkm"
  | "lapangan"
  | "tpu"
  | "jembatan"
  | "fasilitas_umum";

export type GeometryLayerId =
  | "desa"
  | "dusun"
  | "jalan"
  | "sungai"
  | "fasilitas"
  | "rt";

export type CategoryLayerId =
  | "umkm"
  | "sekolah"
  | "masjid"
  | "puskesmas"
  | "kantor_desa"
  | "lapangan"
  | "tpu"
  | "jembatan"
  | "fasilitas_umum";

export type LayerId = GeometryLayerId | CategoryLayerId;

export type BasemapId = "streets" | "bing";

export interface DesaProperties {
  /** Normalized display name (optional — official exports often use WADMKD/NAMOBJ) */
  nama?: string;
  WADMKD?: string;
  NAMOBJ?: string;
  WADMKC?: string;
  WADMKK?: string;
  WADMPR?: string;
  OBJECTID?: number | string;
  KDEPUM?: string;
  [key: string]: unknown;
}

export interface RTProperties {
  /** Nama RT (opsional — fallback ke "RT {fid}") */
  nama?: string;
  /** Nomor urut RT (1, 2, 3, ...) */
  rt?: number | string;
  /** Dusun penempat RT (opsional) */
  dusun?: string;
  fid?: number | string;
  [key: string]: unknown;
}

export interface DusunProperties {
  nama?: string;
  kode?: string;
  fid?: number | string;
  [key: string]: unknown;
}

export interface JalanProperties {
  /** Opsional — export QGIS sering hanya punya fid */
  nama?: string;
  jenis?: string;
  name?: string;
  NAMOBJ?: string;
  fid?: number | string;
  [key: string]: unknown;
}

export interface SungaiProperties {
  nama?: string;
  name?: string;
  NAMOBJ?: string;
  fid?: number | string;
  [key: string]: unknown;
}

export interface FasilitasProperties {
  nama: string;
  kategori: FasilitasKategori;
  dusun?: string;
  deskripsi?: string;
  foto?: string;
}

export type RTFeature = Feature<Polygon | MultiPolygon, RTProperties>;
export type DesaFeature = Feature<Polygon | MultiPolygon, DesaProperties>;
export type DusunFeature = Feature<Polygon | MultiPolygon, DusunProperties>;
export type JalanFeature = Feature<LineString | MultiLineString, JalanProperties>;
export type SungaiFeature = Feature<LineString | MultiLineString, SungaiProperties>;
export type FasilitasFeature = Feature<Point, FasilitasProperties>;

export type DesaCollection = FeatureCollection<Polygon | MultiPolygon, DesaProperties>;
export type DusunCollection = FeatureCollection<Polygon | MultiPolygon, DusunProperties>;
export type RTCollection = FeatureCollection<Polygon | MultiPolygon, RTProperties>;
export type JalanCollection = FeatureCollection<LineString | MultiLineString, JalanProperties>;
export type SungaiCollection = FeatureCollection<LineString | MultiLineString, SungaiProperties>;
export type FasilitasCollection = FeatureCollection<Point, FasilitasProperties>;

export type SearchResultType = "desa" | "dusun" | "jalan" | "fasilitas";

export interface SearchResult {
  id: string;
  type: SearchResultType;
  nama: string;
  subtitle?: string;
  kategori?: FasilitasKategori;
  coordinates: [number, number];
  bounds?: [[number, number], [number, number]];
  featureId?: string | number;
}

export interface MapData {
  /** Semua desa/pekon sekitar (desa.geojson) — outline + label NAMOBJ */
  desa: DesaCollection | null;
  /** Batas fokus Sukamulya (BatasSukamulya.geojson) — lubang mask */
  batasSukamulya: DesaCollection | null;
  /** Batas RT (digabung dari BatasRT/*.geojson) */
  rt: RTCollection | null;
  dusun: DusunCollection | null;
  jalan: JalanCollection | null;
  sungai: SungaiCollection | null;
  fasilitas: FasilitasCollection | null;
}
