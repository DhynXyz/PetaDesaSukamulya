"use client";

import { SlidersHorizontal } from "lucide-react";
import { useMapContext, type CategoryFilter as CategoryFilterType } from "@/context/MapContext";
import { FILTER_OPTIONS } from "@/lib/layers";

export function CategoryFilter() {
  const { categoryFilter, setCategoryFilter } = useMapContext();

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.04em] text-[color:var(--text-secondary)]">
        <SlidersHorizontal className="h-3.5 w-3.5" />
        Filter kategori
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FILTER_OPTIONS.map((option) => {
          const active = categoryFilter === option.id;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setCategoryFilter(option.id as CategoryFilterType)}
              className={`chip ${active ? "active" : ""}`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}