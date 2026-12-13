"use client";

import { useMapContext } from "@/context/MapContext";
import { BASEMAP_LIST } from "@/lib/basemaps";

export function StatusBar() {
  const { cursor, basemap, data } = useMapContext();

  const activeBasemap = BASEMAP_LIST.find((item) => item.id === basemap)?.label ?? basemap;
  const markerCount = data.fasilitas?.features.length ?? 0;
  const cursorText =
    cursor !== null
      ? `${cursor[0].toFixed(5)}, ${cursor[1].toFixed(5)}`
      : "--, --";

  return (
    <div className="panel fixed inset-x-0 bottom-0 z-[2000] flex h-9 items-center gap-4 rounded-none border-b-0 border-t px-4 font-mono text-[11px] text-[color:var(--text-secondary)]">
      <span className="flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--text-secondary)]" />
        {cursorText}
      </span>
      <span className="text-[color:var(--border-strong)]">·</span>
      <span>
        {markerCount} titik fasilitas
      </span>
      <span className="text-[color:var(--border-strong)]">·</span>
      <span className="uppercase tracking-[0.12em]">Basemap: {activeBasemap}</span>
    </div>
  );
}