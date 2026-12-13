import type {
  DesaCollection,
  DusunCollection,
  FasilitasCollection,
  JalanCollection,
  MapData,
  RTCollection,
  SungaiCollection,
} from "@/types/geo";

async function fetchGeoJson<T>(path: string): Promise<T> {
  const response = await fetch(path);

  if (!response.ok) {
    throw new Error(`Gagal memuat ${path}: ${response.status} ${response.statusText}`);
  }

  return (await response.json()) as T;
}

/** Manifest: daftar file RT di /data/BatasRT/. Edit di sini kalau nambah/hapus file. */
export const RT_FILES: string[] = [
  "RT1",
  "RT2",
  "RT3",
  "RT4",
  "RT5",
  "RT6",
  "RT7",
  "RT8",
  "RT9",
  "RT10",
  "RT11",
  "RT12",
];

async function loadRTFiles(): Promise<RTCollection> {
  const collections = await Promise.all(
    RT_FILES.map((name) =>
      fetchGeoJson<RTCollection>(`/data/BatasRT/${name}.geojson`).catch(() => null),
    ),
  );

  // Properties di file RT asli hanya berisi fid (=1). Nomor RT yang sebenarnya
  // tersimpan di nama file (RT1.geojson → RT 1), jadi injeksi ke properties
  // agar warna + label tiap RT bisa dibedakan.
  const features: RTCollection["features"] = [];

  collections.forEach((collection, fileIndex) => {
    if (!collection) return;
    const rtNumber = parseInt(RT_FILES[fileIndex].replace(/\D/g, ""), 10);
    const rt = Number.isFinite(rtNumber) ? rtNumber : fileIndex + 1;

    for (const feature of collection.features) {
      features.push({
        ...feature,
        properties: {
          ...feature.properties,
          rt,
          nama: `RT ${rt}`,
        },
      });
    }
  });

  return {
    type: "FeatureCollection",
    name: "batas_rt",
    features,
  } as RTCollection;
}

/** Semua pecon/desa sekitar (label NAMOBJ + outline) */
export const DESA_GEOJSON_PATH = "/data/desa.geojson";

/** Batas fokus Desa Sukamulya (lubang mask) */
export const BATAS_SUKAMULYA_PATH = "/data/BatasSukamulya.geojson";

export async function loadMapData(): Promise<MapData> {
  const [desa, batasSukamulya, rt, dusun, jalan, sungai, fasilitas] = await Promise.all([
    fetchGeoJson<DesaCollection>(DESA_GEOJSON_PATH),
    fetchGeoJson<DesaCollection>(BATAS_SUKAMULYA_PATH),
    loadRTFiles(),
    fetchGeoJson<DusunCollection>("/data/dusun.geojson"),
    fetchGeoJson<JalanCollection>("/data/jalan.geojson"),
    fetchGeoJson<SungaiCollection>("/data/sungai.geojson"),
    fetchGeoJson<FasilitasCollection>("/data/fasilitas.geojson"),
  ]);

  return { desa, batasSukamulya, rt, dusun, jalan, sungai, fasilitas };
}
