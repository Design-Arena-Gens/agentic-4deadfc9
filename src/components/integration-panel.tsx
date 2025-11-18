'use client';

import { useMemo, useState } from "react";
import { DateTime } from "luxon";
import { formatDateTime } from "@/lib/timezone-utils";

type IntegrationPanelProps = {
  timeZones: string[];
  anchorZone: string;
};

type IntegrationStatus = {
  type: "idle" | "copied" | "error";
  message?: string;
};

const defaultDurationMinutes = 45;

export const IntegrationPanel = ({ timeZones, anchorZone }: IntegrationPanelProps) => {
  const [eventName, setEventName] = useState("Global Sync");
  const [notes, setNotes] = useState("Agenda: unblockers, updates, next actions.");
  const [durationMinutes, setDurationMinutes] = useState(defaultDurationMinutes);
  const [eventDate, setEventDate] = useState(() =>
    DateTime.now().setZone(anchorZone).plus({ hours: 2 }).startOf("hour").toFormat("yyyy-LL-dd")
  );
  const [eventTime, setEventTime] = useState(() =>
    DateTime.now().setZone(anchorZone).plus({ hours: 2 }).startOf("hour").toFormat("HH:mm")
  );
  const [status, setStatus] = useState<IntegrationStatus>({ type: "idle" });

  const startDateTime = useMemo(() => {
    return DateTime.fromISO(`${eventDate}T${eventTime}`, { zone: anchorZone });
  }, [anchorZone, eventDate, eventTime]);

  const endDateTime = useMemo(
    () => startDateTime.plus({ minutes: durationMinutes }),
    [startDateTime, durationMinutes]
  );

  const conversions = useMemo(() => {
    return timeZones.map((zone) => ({
      zone,
      start: formatDateTime(zone, startDateTime),
      end: formatDateTime(zone, endDateTime),
    }));
  }, [endDateTime, startDateTime, timeZones]);

  const googleCalendarUrl = useMemo(() => {
    const startUtc = startDateTime.toUTC().toFormat("yyyyLLdd'T'HHmmss'Z'");
    const endUtc = endDateTime.toUTC().toFormat("yyyyLLdd'T'HHmmss'Z'");
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: eventName,
      dates: `${startUtc}/${endUtc}`,
      details: notes,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }, [endDateTime, eventName, notes, startDateTime]);

  const outlookUrl = useMemo(() => {
    const startIso = startDateTime.toUTC().toISO({ suppressMilliseconds: true }) ?? "";
    const endIso = endDateTime.toUTC().toISO({ suppressMilliseconds: true }) ?? "";
    const params = new URLSearchParams({
      path: "/calendar/action/compose",
      rru: "addevent",
      subject: eventName,
      body: notes,
      startdt: startIso,
      enddt: endIso,
    });
    return `https://outlook.live.com/owa/?${params.toString()}`;
  }, [endDateTime, eventName, notes, startDateTime]);

  const icsContent = useMemo(() => {
    const slug =
      eventName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "event";
    const uid = `${slug}-${startDateTime.toUTC().toFormat("yyyyLLddHHmmss")}`;
    const dtStamp = DateTime.now().toUTC().toFormat("yyyyLLdd'T'HHmmss'Z'");
    const dtStart = startDateTime.toUTC().toFormat("yyyyLLdd'T'HHmmss'Z'");
    const dtEnd = endDateTime.toUTC().toFormat("yyyyLLdd'T'HHmmss'Z'");

    const escape = (value: string) =>
      value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

    return [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Agentic World Clock//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `SUMMARY:${escape(eventName)}`,
      `DESCRIPTION:${escape(notes)}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
  }, [endDateTime, eventName, notes, startDateTime]);

  const slackTemplate = useMemo(() => {
    const lines = conversions.map(
      ({ zone, start }) => `• *${zone}*: ${start.replace(",", "")}`
    );
    return `*${eventName}*\n${notes}\n${lines.join("\n")}`;
  }, [conversions, eventName, notes]);

  const copyToClipboard = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setStatus({ type: "copied", message: "Copied to clipboard" });
      setTimeout(() => setStatus({ type: "idle" }), 2000);
    } catch (error) {
      console.error(error);
      setStatus({ type: "error", message: "Unable to access clipboard" });
    }
  };

  const downloadIcs = () => {
    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${eventName.replace(/\s+/g, "-").toLowerCase()}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-3xl border border-zinc-200/70 bg-white/70 p-6 shadow-inner shadow-zinc-900/5 backdrop-blur-sm dark:border-zinc-800/60 dark:bg-zinc-900/50 dark:shadow-black/10">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            Calendar & app integrations
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Generate calendar invites, share to messaging tools, and keep distributed teams aligned.
          </p>
        </div>
        {status.type !== "idle" && (
          <span
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${
              status.type === "copied"
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                : "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300"
            }`}
          >
            {status.message}
          </span>
        )}
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr),minmax(0,1fr)]">
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
              Event name
              <input
                value={eventName}
                onChange={(event) => setEventName(event.target.value)}
                className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
              Duration (minutes)
              <input
                type="number"
                min={5}
                step={5}
                value={durationMinutes}
                onChange={(event) => setDurationMinutes(Number(event.target.value))}
                className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
              Date ({anchorZone})
              <input
                type="date"
                value={eventDate}
                onChange={(event) => setEventDate(event.target.value)}
                className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
              Time ({anchorZone})
              <input
                type="time"
                value={eventTime}
                onChange={(event) => setEventTime(event.target.value)}
                className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
            Notes
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={3}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800 focus:border-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
            />
          </label>

          <div className="flex flex-wrap gap-3">
            <a
              href={googleCalendarUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-zinc-900 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Open in Google Calendar
            </a>
            <a
              href={outlookUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-zinc-200 px-6 py-2.5 text-sm font-medium text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-white"
            >
              Open in Outlook
            </a>
            <button
              onClick={() => copyToClipboard(slackTemplate)}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-zinc-200 px-6 py-2.5 text-sm font-medium text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-white"
            >
              Copy Slack summary
            </button>
            <button
              onClick={() => copyToClipboard(icsContent)}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-zinc-200 px-6 py-2.5 text-sm font-medium text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-white"
            >
              Copy ICS data
            </button>
            <button
              onClick={downloadIcs}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-transparent bg-zinc-100 px-6 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              Download invite
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border border-zinc-200 bg-white/60 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-widest text-zinc-400">
              Time conversions
            </h3>
            <div className="space-y-2 text-sm">
              {conversions.map(({ zone, start, end }) => (
                <div
                  key={zone}
                  className="flex items-start justify-between gap-3 rounded-xl bg-zinc-100/60 px-3 py-2 text-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-200"
                >
                  <div>
                    <p className="font-medium">{zone}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {start} → {end}
                    </p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-zinc-400 dark:bg-zinc-900 dark:text-zinc-500">
                    {startDateTime
                      .setZone(zone)
                      .toFormat("ccc • HH:mm")}{" "}
                    → {endDateTime.setZone(zone).toFormat("HH:mm")}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-dashed border-zinc-300 p-5 text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            <p className="font-semibold text-zinc-600 dark:text-zinc-300">Integration tips</p>
            <ul className="mt-2 space-y-1">
              <li>• Paste the Slack summary directly into any channel or DM.</li>
              <li>• Use the ICS data with tools like Notion, Linear, Confluence, or Jira.</li>
              <li>• Embed the conversions widget in docs via Vercel Edge Config or CMS snippets.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
