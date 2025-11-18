'use client';

import { DateTime } from "luxon";
import { formatDateTime, formatOffset, relativeOffsetHours } from "@/lib/timezone-utils";

type TimezoneCardProps = {
  zone: string;
  anchorZone: string;
  reference: DateTime;
  onRemove?: (zone: string) => void;
  onPromote?: (zone: string) => void;
  isAnchor?: boolean;
};

export const TimezoneCard = ({
  zone,
  anchorZone,
  reference,
  onRemove,
  onPromote,
  isAnchor = false,
}: TimezoneCardProps) => {
  const formattedDate = formatDateTime(zone, reference);
  const offset = formatOffset(zone, reference);
  const relative = relativeOffsetHours(anchorZone, zone, reference);
  const now = reference.setZone(zone);

  return (
    <div className="relative flex flex-col gap-2 rounded-2xl border border-zinc-200/80 bg-white/70 p-5 shadow-sm shadow-zinc-900/5 backdrop-blur dark:border-zinc-800/60 dark:bg-zinc-900/60 dark:shadow-black/20">
      <header className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
            {offset}
          </p>
          <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">{zone}</h3>
        </div>
        <div className="flex gap-2">
          {!isAnchor && onPromote && (
            <button
              onClick={() => onPromote(zone)}
              className="rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white"
            >
              Set primary
            </button>
          )}
          {onRemove && (
            <button
              onClick={() => onRemove(zone)}
              className="rounded-full border border-transparent px-3 py-1 text-xs font-medium text-zinc-500 transition hover:border-zinc-200 hover:text-red-500 dark:hover:border-zinc-700 dark:hover:text-red-400"
            >
              Remove
            </button>
          )}
        </div>
      </header>
      <p className="text-3xl font-medium text-zinc-900 dark:text-white">
        {now.toLocaleString(DateTime.TIME_WITH_SECONDS)}
      </p>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">{formattedDate}</p>
      <div className="flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 dark:bg-emerald-500/10">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {relative}
        </span>
        <span className="text-zinc-400 dark:text-zinc-500">vs {anchorZone}</span>
      </div>
    </div>
  );
};
