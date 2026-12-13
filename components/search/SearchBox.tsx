"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X, MapPin, Route, Building2, ArrowUpRight } from "lucide-react";
import { useMapContext } from "@/context/MapContext";
import { filterSearchResults } from "@/utils/map";
import type { SearchResult } from "@/types/geo";

function ResultIcon({ type }: { type: SearchResult["type"] }) {
  if (type === "jalan") return <Route className="h-3.5 w-3.5 text-[color:var(--text-secondary)]" />;
  if (type === "dusun") return <MapPin className="h-3.5 w-3.5 text-[color:var(--text-secondary)]" />;
  if (type === "desa") return <MapPin className="h-3.5 w-3.5 text-[color:var(--text-secondary)]" />;
  return <Building2 className="h-3.5 w-3.5 text-[color:var(--text-secondary)]" />;
}

export function SearchBox() {
  const { searchIndex, focusResult, setSidebarOpen } = useMapContext();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => filterSearchResults(searchIndex, query), [searchIndex, query]);

  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function handleSelect(result: SearchResult) {
    focusResult(result);
    setQuery(result.nama);
    setOpen(false);
    setSidebarOpen(false);
  }

  return (
    <div ref={rootRef} className="relative">
      <div className="search-bar relative rounded-lg">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--text-tertiary)]" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Desa, fasilitas, dusun, jalan..."
          className="w-full rounded-lg bg-transparent py-2.5 pl-9 pr-9 text-sm text-[color:var(--text-primary)] outline-none placeholder:text-[color:var(--text-tertiary)]"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              focusResult(null);
              setOpen(false);
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[color:var(--text-tertiary)] hover:text-[color:var(--text-primary)]"
            aria-label="Hapus pencarian"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      {open && query.trim() ? (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 max-h-64 overflow-auto rounded-xl border border-[color:var(--border)] bg-[color:var(--bg)] py-1.5 shadow-2xl">
          {results.length === 0 ? (
            <p className="px-3 py-3 text-sm text-[color:var(--text-secondary)]">
              Tidak ada hasil untuk &ldquo;{query}&rdquo;
            </p>
          ) : (
            results.map((result) => (
              <button
                key={result.id}
                type="button"
                onClick={() => handleSelect(result)}
                className="group flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition-colors duration-120 hover:bg-[color:var(--surface-strong)]"
              >
                <span className="mt-0.5 rounded-md border border-[color:var(--border)] p-1.5">
                  <ResultIcon type={result.type} />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-medium text-[color:var(--text-primary)]">
                    {result.nama}
                  </span>
                  <span className="block text-xs capitalize text-[color:var(--text-secondary)]">
                    {result.subtitle}
                  </span>
                </span>
                <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 text-[color:var(--text-tertiary)] group-hover:text-[color:var(--text-primary)]" />
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}