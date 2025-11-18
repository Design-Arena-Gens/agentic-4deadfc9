'use client';

import { useMemo, useState } from "react";
import { getTimeZoneOptions } from "@/lib/timezone-utils";

type TimezoneSelectorProps = {
  onSelect: (zone: string) => void;
  disabledZones: string[];
};

export const TimezoneSelector = ({ onSelect, disabledZones }: TimezoneSelectorProps) => {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const options = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return getTimeZoneOptions()
      .filter((option) => !disabledZones.includes(option.id))
      .filter((option) => {
        if (!normalizedQuery) return true;
        return (
          option.id.toLowerCase().includes(normalizedQuery) ||
          option.label.toLowerCase().includes(normalizedQuery)
        );
      })
      .slice(0, 30);
  }, [disabledZones, query]);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen((open) => !open)}
        className="flex w-full items-center justify-between rounded-full border border-zinc-200 bg-white px-5 py-3 text-sm font-medium text-zinc-700 shadow-sm transition hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:text-white"
      >
        Add time zone
        <span aria-hidden className="text-lg">
          +
        </span>
      </button>
      {isOpen ? (
        <div className="absolute z-20 mt-3 w-80 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xl shadow-zinc-900/10 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/30">
          <input
            autoFocus
            placeholder="Search regions, cities or UTC offsets"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="mb-3 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700 outline-none focus:border-zinc-400 focus:bg-white dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:focus:border-zinc-500"
          />
          <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
            {options.length === 0 ? (
              <p className="px-2 py-4 text-center text-sm text-zinc-500">No matches found.</p>
            ) : (
              options.map((option) => (
                <button
                  key={option.id}
                  onClick={() => {
                    onSelect(option.id);
                    setQuery("");
                    setIsOpen(false);
                  }}
                  className="flex w-full flex-col rounded-xl px-3 py-2 text-left text-sm transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <span className="font-medium text-zinc-800 dark:text-zinc-100">
                    {option.label}
                  </span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">{option.id}</span>
                </button>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};
