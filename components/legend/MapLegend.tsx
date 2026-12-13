"use client";

import { useState } from "react";
import { X, Layers } from "lucide-react";
import { useMapContext } from "@/context/MapContext";
import { CATEGORY_LAYERS, GEOMETRY_LAYERS, RT_COLORS } from "@/lib/layers";
import { getMarkerVisual } from "@/lib/icons";
import { CategoryGlyph } from "@/components/shared/CategoryGlyph";

export function MapLegend() {
  const { visibility, categoryFilter } = useMapContext();
  const [collapsed, setCollapsed] = useState(true);

  const geometryItems = GEOMETRY_LAYERS.filter(
    (layer) => layer.id !== "fasilitas" && visibility[layer.id],
  );

  const categoryItems = CATEGORY_LAYERS.filter((layer) => {
    if (!visibility.fasilitas || !visibility[layer.id]) return false;
    if (categoryFilter !== "semua" && layer.kategori !== categoryFilter) return false;
    return true;
  });

  if (geometryItems.length === 0 && categoryItems.length === 0) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className="panel absolute right-4 top-4 z-[1200] flex items-center gap-2 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.04em] text-[color:var(--text-secondary)] transition-colors duration-120 hover:bg-[color:var(--surface-strong)]"
        aria-label="Toggle legenda"
      >
        <Layers className="h-3.5 w-3.5" />
        Legenda
      </button>

      {!collapsed ? (
        <div className="panel absolute right-4 top-[68px] z-[1200] max-h-[70vh] w-[220px] overflow-y-auto p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[color:var(--text-secondary)]">
              Legenda
            </p>
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="rounded p-0.5 text-[color:var(--text-tertiary)] hover:text-[color:var(--text-primary)]"
              aria-label="Tutup legenda"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <ul className="space-y-1.5">
            {geometryItems.map((layer) => (
              <li key={layer.id} className="flex items-center gap-2 text-xs text-[color:var(--text-primary)]">
                {layer.legend.type === "line" ? (
                  <span
                    className="h-0.5 w-5 rounded-full"
                    style={{ backgroundColor: layer.legend.color }}
                  />
                ) : (
                  <span
                    className="h-2.5 w-2.5 rounded-sm border"
                    style={{
                      backgroundColor: layer.legend.fillColor ?? layer.legend.color,
                      borderColor: layer.legend.color,
                    }}
                  />
                )}
                <span>{layer.label}</span>
              </li>
            ))}

            {visibility.rt ? (
              <li className="pt-1">
                <p className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.04em] text-[color:var(--text-tertiary)]">
                  Warna RT
                </p>
                <ul className="grid grid-cols-4 gap-1">
                  {RT_COLORS.map((color, index) => (
                    <li key={color} className="flex items-center gap-1">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-sm"
                        style={{ backgroundColor: color }}
                      />
                      <span className="font-mono text-[10px] leading-none text-[color:var(--text-secondary)]">
                        {index + 1}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ) : null}

            {categoryItems.map((layer) => {
              const visual = getMarkerVisual(layer.kategori);
              return (
                <li key={layer.id} className="flex items-center gap-2 text-xs text-[color:var(--text-primary)]">
                  <span
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md"
                    style={{ backgroundColor: visual.color }}
                  >
                    <CategoryGlyph path={visual.emoji} size={13} />
                  </span>
                  <span>{layer.label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </>
  );
}