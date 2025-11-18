'use client';

import { useEffect, useMemo, useState } from "react";
import { DateTime } from "luxon";
import { TimezoneCard } from "@/components/timezone-card";
import { TimezoneSelector } from "@/components/timezone-selector";
import { IntegrationPanel } from "@/components/integration-panel";

const STORAGE_KEY = "agentic-world-clock:v1";
const defaultZones = ["UTC", "America/New_York", DateTime.now().zoneName];

export const WorldClockBoard = () => {
  const [timeZones, setTimeZones] = useState<string[]>(() => {
    if (typeof window === "undefined") return defaultZones;
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (!stored) return defaultZones;
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
      return defaultZones;
    } catch {
      return defaultZones;
    }
  });
  const [reference, setReference] = useState(DateTime.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      setReference(DateTime.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(timeZones));
  }, [timeZones]);

  const anchorZone = useMemo(() => timeZones[0] ?? DateTime.now().zoneName, [timeZones]);

  const addZone = (zone: string) => {
    setTimeZones((prev) => {
      if (prev.includes(zone)) return prev;
      return [...prev, zone];
    });
  };

  const removeZone = (zone: string) => {
    setTimeZones((prev) => prev.filter((item) => item !== zone));
  };

  const promoteZone = (zone: string) => {
    setTimeZones((prev) => {
      const filtered = prev.filter((item) => item !== zone);
      return [zone, ...filtered];
    });
  };

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-6 rounded-3xl border border-zinc-200/70 bg-white/80 p-6 shadow-sm shadow-zinc-900/5 backdrop-blur dark:border-zinc-800/60 dark:bg-zinc-900/50 dark:shadow-black/20">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
              Live world clock
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Track distributed teammates, offices, and key markets at a glance. Promote a zone to
              make it your primary reference for meetings.
            </p>
          </div>
          <TimezoneSelector onSelect={addZone} disabledZones={timeZones} />
        </header>

        <div className="grid gap-4 lg:grid-cols-3">
          {timeZones.map((zone, index) => (
            <TimezoneCard
              key={zone}
              zone={zone}
              anchorZone={anchorZone}
              reference={reference}
              onRemove={timeZones.length > 1 ? removeZone : undefined}
              onPromote={promoteZone}
              isAnchor={index === 0}
            />
          ))}
        </div>
      </div>

      <IntegrationPanel timeZones={timeZones} anchorZone={anchorZone} />
    </section>
  );
};

