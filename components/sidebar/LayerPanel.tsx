"use client";

import { Layers } from "lucide-react";
import { useMapContext } from "@/context/MapContext";
import { CATEGORY_LAYERS, GEOMETRY_LAYERS, SIDEBAR_LAYER_ORDER } from "@/lib/layers";
import type { LayerId } from "@/types/geo";

function getMeta(id: LayerId) {
  const geo = GEOMETRY_LAYERS.find((l) => l.id === id);
  if (geo) return { label: geo.label, color: geo.legend.color, isCategory: false };
  const cat = CATEGORY_LAYERS.find((l) => l.id === id);
  return cat
    ? { label: cat.label, color: cat.color, isCategory: true }
    : { label: id, color: "#9ca3af", isCategory: false };
}

export function LayerPanel() {
  const { visibility, toggleLayer, setLayerVisibility } = useMapContext();

  const visibleCount = Object.values(visibility).filter(Boolean).length;
  const totalCount = SIDEBAR_LAYER_ORDER.length;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.04em] text-[color:var(--text-secondary)]">
          <Layers className="h-3.5 w-3.5" />
          Layer
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded border border-[color:var(--border)] px-1.5 py-0.5 font-mono text-[10px] text-[color:var(--text-secondary)]">
            {visibleCount}/{totalCount}
          </span>
          <button
            type="button"
            onClick={() => {
              const allOn = visibleCount === totalCount;
              for (const id of SIDEBAR_LAYER_ORDER) {
                setLayerVisibility(id, !allOn);
              }
            }}
            className="text-[11px] font-medium text-[color:var(--text-secondary)] transition-colors duration-120 hover:text-[color:var(--text-primary)]"
          >
            {visibleCount === totalCount ? "Sembunyikan" : "Tampilkan"}
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] backdrop-blur-md">
        <ul className="divide-y divide-[color:var(--border)]">
          {SIDEBAR_LAYER_ORDER.map((id) => {
            const checked = visibility[id];
            const meta = getMeta(id);

            return (
              <li key={id}>
                <label
                  className={`group flex cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors duration-120 ${
                    checked
                      ? "hover:bg-[color:var(--surface-strong)]"
                      : "opacity-55 hover:opacity-100 hover:bg-[color:var(--surface-strong)]"
                  }`}
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-sm"
                    style={{ backgroundColor: meta.color }}
                  />
                  <span className="flex-1 text-sm font-normal text-[color:var(--text-primary)]">
                    {meta.label}
                  </span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleLayer(id)}
                    className="layer-checkbox"
                    aria-label={`Toggle ${meta.label}`}
                  />
                </label>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}