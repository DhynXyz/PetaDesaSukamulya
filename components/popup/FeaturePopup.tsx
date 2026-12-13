"use client";

import { getMarkerVisual } from "@/lib/icons";
import { CategoryGlyph } from "@/components/shared/CategoryGlyph";
import type { FasilitasProperties } from "@/types/geo";

interface FeaturePopupProps {
  properties: FasilitasProperties;
  coordinates?: [number, number];
}

export function FeaturePopupContent({ properties, coordinates }: FeaturePopupProps) {
  const visual = getMarkerVisual(properties.kategori);

  return (
    <div className="min-w-[220px] max-w-[280px] font-sans text-[color:var(--text-primary)]">
      <div className="mb-2 flex items-start gap-2">
        <span
          className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow"
          style={{ backgroundColor: visual.color }}
        >
          <CategoryGlyph path={visual.emoji} size={16} />
        </span>
        <div>
          <h3 className="text-sm font-semibold leading-snug text-[color:var(--text-accent)]">
            {properties.nama}
          </h3>
          <p className="text-xs font-medium text-[color:var(--text-accent)]">{visual.label}</p>
        </div>
      </div>

      <dl className="space-y-1.5 text-xs">
        {properties.dusun ? (
          <div className="flex gap-2">
            <dt className="w-16 shrink-0 text-[color:var(--text-accent)]">Dusun</dt>
            <dd className="font-medium text-[color:var(--text-accent]">{properties.dusun}</dd>
          </div>
        ) : null}

        {properties.deskripsi ? (
          <div className="flex gap-2">
            <dt className="w-16 shrink-0 text-[color:var(--text-accent)]">Info</dt>
            <dd className="leading-relaxed text-[color:var(--text-accent)]">
              {properties.deskripsi}
            </dd>
          </div>
        ) : null}

        {coordinates ? (
          <div className="flex gap-2">
            <dt className="w-16 shrink-0 text-[color:var(--text-accent)]">Koordinat</dt>
            <dd className="font-mono text-[11px] text-[color:var(--text-accent)]">
              {coordinates[0].toFixed(5)}, {coordinates[1].toFixed(5)}
            </dd>
          </div>
        ) : null}
      </dl>

      {properties.foto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={properties.foto}
          alt={properties.nama}
          className="mt-2 h-28 w-full rounded-lg object-cover"
        />
      ) : null}
    </div>
  );
}