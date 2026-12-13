import type { FasilitasKategori } from "@/types/geo";
import { getCategoryMeta } from "@/lib/layers";

export interface MarkerVisual {
  emoji: string;
  color: string;
  label: string;
}

const MARKER_GLYPHS: Record<FasilitasKategori, string> = {
  kantor_desa: "M4 10l8-7 8 7v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9zM9 20v-6h6v6",
  masjid: "M12 2v20M12 4c3 0 5 2 5 5l-2 1h-6L7 9c0-3 2-5 5-5zM7 15h10M8 18h8",
  sekolah: "M2 21h20M3 9l9-5 9 5M4 9v12M20 9v12M10 21v-6h4v6",
  puskesmas: "M3 9h18M9 3h6M12 3v18M12 9l-3 6h6l-3-6z",
  umkm: "M6 21l1-9h10l1 9H6zM8 12V8a4 4 0 1 1 8 0v4",
  lapangan: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 9l2 3-2 3-2-3 2-3z",
  tpu: "M4 21h16M6 21V8a6 6 0 0 1 12 0v13M9 21v-8M15 21v-8M8 8h8",
  jembatan: "M3 17v-5h4v5M13 17v-5h4v5M7 12v-4h4v4M13 8v4M3 17h18",
  fasilitas_umum: "M12 3l9 4-9 4-9-4 9-4zM3 9v6l9 4 9-4V9M3 9v6l9 4 9-4V9",
};

export function getMarkerVisual(kategori: FasilitasKategori): MarkerVisual {
  const meta = getCategoryMeta(kategori);

  return {
    emoji: MARKER_GLYPHS[kategori],
    color: meta.color,
    label: meta.label,
  };
}

export function createMarkerHtml(kategori: FasilitasKategori, highlighted = false): string {
  const { emoji, color } = getMarkerVisual(kategori);
  const scale = highlighted ? "1.12" : "1";
  const shadow = highlighted
    ? "0 0 0 4px rgba(255,255,255,0.85), 0 6px 14px rgba(0,0,0,0.3)"
    : "0 6px 14px rgba(0,0,0,0.22)";
  const border = highlighted ? "2.5px solid var(--accent)" : "2px solid #ffffff";

  return `
    <div style="
      width: 36px;
      height: 36px;
      border-radius: 50% 50% 50% 4px;
      transform: rotate(-45deg) scale(${scale});
      background: ${color};
      border: ${border};
      box-shadow: ${shadow};
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.15s ease;
    ">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
        style="transform: rotate(45deg);">
        <path d="${emoji}"/>
      </svg>
    </div>
  `;
}