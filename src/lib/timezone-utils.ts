import { DateTime } from "luxon";

export type TimeZoneOption = {
  id: string;
  label: string;
  group: string;
};

export const getTimeZoneOptions = (): TimeZoneOption[] => {
  const zones =
    typeof Intl.supportedValuesOf === "function"
      ? Intl.supportedValuesOf("timeZone")
      : fallbackTimeZones;

  return zones.map((zone) => {
    const parts = zone.split("/");
    const group = parts.length > 1 ? parts[0] : "Other";
    const label = parts
      .slice(1)
      .join(" / ")
      .replace(/_/g, " ");

    return {
      id: zone,
      label: label || zone.replace(/_/g, " "),
      group,
    };
  });
};

export const formatOffset = (zone: string, reference: DateTime) => {
  const dt = reference.setZone(zone);
  const offsetMinutes = dt.offset;
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const absolute = Math.abs(offsetMinutes);
  const hours = Math.floor(absolute / 60)
    .toString()
    .padStart(2, "0");
  const minutes = (absolute % 60).toString().padStart(2, "0");
  return `UTC${sign}${hours}:${minutes}`;
};

export const relativeOffsetHours = (fromZone: string, toZone: string, reference: DateTime) => {
  const from = reference.setZone(fromZone);
  const to = reference.setZone(toZone);
  const offset = (to.offset - from.offset) / 60;
  if (offset === 0) return "same time";
  const sign = offset > 0 ? "+" : "-";
  const absolute = Math.abs(offset);
  const whole = Math.floor(absolute);
  const fractional = absolute - whole;
  const minutes = Math.round(fractional * 60);
  const hoursPart = whole ? `${whole}h` : "";
  const minutesPart = minutes ? `${minutes}m` : "";
  return `${sign}${hoursPart}${minutesPart}`.trim();
};

export const formatDateTime = (zone: string, reference: DateTime) =>
  reference
    .setZone(zone)
    .toLocaleString(DateTime.DATETIME_MED_WITH_SECONDS);

const fallbackTimeZones = [
  "UTC",
  "Etc/GMT",
  "Etc/GMT+1",
  "Etc/GMT-1",
  "America/New_York",
  "America/Los_Angeles",
  "America/Chicago",
  "America/Denver",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Paris",
  "Asia/Tokyo",
  "Asia/Shanghai",
  "Asia/Singapore",
  "Australia/Sydney",
];
