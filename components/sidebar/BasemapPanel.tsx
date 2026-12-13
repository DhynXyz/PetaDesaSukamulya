"use client";

import { useMapContext } from "@/context/MapContext";
import { BASEMAP_LIST } from "@/lib/basemaps";

export function BasemapPanel() {
  const { basemap, setBasemap } = useMapContext();

  return (
    <section className="space-y-3">
      <div className="flex overflow-hidden rounded-lg border border-[color:var(--border)] bg-[color:var(--surface)]">
        {BASEMAP_LIST.map((item, index) => {
          const active = basemap === item.id;
          const isFirst = index === 0;
          const isLast = index === BASEMAP_LIST.length - 1;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setBasemap(item.id)}
              className={`flex-1 px-3 py-2 text-xs font-medium transition-colors duration-120 ${
                isFirst ? "rounded-l-lg" : ""
              } ${isLast ? "rounded-r-lg" : ""} ${
                active
                  ? "bg-[color:var(--accent)] text-[color:var(--bg)]"
                  : "text-[color:var(--text-secondary)] hover:bg-[color:var(--surface-strong)] hover:text-[color:var(--text-primary)]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}