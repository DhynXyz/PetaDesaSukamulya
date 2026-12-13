"use client";

import { Map } from "lucide-react";
import { useMapContext } from "@/context/MapContext";
import { SearchBox } from "@/components/search/SearchBox";
import { CategoryFilter } from "@/components/filter/CategoryFilter";
import { LayerPanel } from "@/components/sidebar/LayerPanel";
import { BasemapPanel } from "@/components/sidebar/BasemapPanel";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[color:var(--text-secondary)]">
      {children}
    </h2>
  );
}

export function SidebarContent({ showSearch = false }: { showSearch?: boolean }) {
  const { data } = useMapContext();

  const layerCount = data
    ? [data.desa, data.dusun, data.jalan, data.sungai, data.fasilitas].filter(Boolean).length
    : 0;

  return (
    <div className="flex min-h-full flex-col gap-5">
      <div className="flex items-center gap-2.5">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-[color:var(--accent)] text-[color:var(--bg)]">
          <Map className="h-4 w-4" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-[color:var(--text-primary)]">Kontrol Peta</p>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[color:var(--text-secondary)]">
            {layerCount} layer data
          </p>
        </div>
      </div>

      {showSearch ? (
        <section className="space-y-2">
          <SectionTitle>Cari lokasi</SectionTitle>
          <SearchBox />
        </section>
      ) : null}

      <section className="space-y-2">
        <SectionTitle>Filter kategori</SectionTitle>
        <CategoryFilter />
      </section>

      <section className="space-y-2">
        <SectionTitle>Layer</SectionTitle>
        <LayerPanel />
      </section>

      <section className="space-y-2">
        <SectionTitle>Basemap</SectionTitle>
        <BasemapPanel />
      </section>
    </div>
  );
}