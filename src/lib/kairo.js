export const DEFAULT_PROFILE = {
  age_band: "14-17",
  wake_time: "07:00",
  bedtime: "22:00",
  sleep_goal_hours: 9,
  focus_goal_minutes: 90,
  session_length_minutes: 45,
  break_minutes: 10,
  daily_session_cap: 4,
  strict_mode: false,
};

export const AGE_BANDS = [
  { value: "11-13", label: "11–13", hours: 10 },
  { value: "14-17", label: "14–17", hours: 9 },
  { value: "18+", label: "18+", hours: 8 },
];

export const WIND_DOWN_MINUTES = 45;

export const WIND_DOWN_STEPS = [
  "Phone out of the room, charging elsewhere",
  "Screens off and lights lowered",
  "Bag packed for tomorrow",
  "Five minutes of something quiet — reading, stretching, breathing",
  "Same bedtime as last night",
];

export function recommendedHours(band) {
  return AGE_BANDS.find((b) => b.value === band)?.hours ?? 9;
}

export function todayISO() {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function toMinutes(hhmm) {
  const [h, m] = String(hhmm || "0:0").split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function fromMinutes(total) {
  const t = ((Math.round(total) % 1440) + 1440) % 1440;
  const h = String(Math.floor(t / 60)).padStart(2, "0");
  const m = String(t % 60).padStart(2, "0");
  return `${h}:${m}`;
}

export function hoursBetween(bedtime, wake) {
  const b = toMinutes(bedtime);
  const w = toMinutes(wake);
  const diff = w >= b ? w - b : 1440 - b + w;
  return Math.round((diff / 60) * 10) / 10;
}

export function bedtimeFor(wake, hours) {
  return fromMinutes(toMinutes(wake) - Math.round(hours * 60));
}

export function windDownFor(bedtime) {
  return fromMinutes(toMinutes(bedtime) - WIND_DOWN_MINUTES);
}

export function fmtMinutes(mins) {
  const total = Math.round(mins || 0);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function fmtDateLong(iso) {
  const date = new Date(`${iso}T00:00:00`);
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

export function fmtDateShort(iso) {
  const date = new Date(`${iso}T00:00:00`);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export function dayLabel(iso) {
  if (!iso) return "No date";
  const today = todayISO();
  if (iso === today) return "Today";
  const t = new Date(`${today}T00:00:00`);
  t.setUTCDate(t.getUTCDate() + 1);
  const tomorrowISO = t.toISOString().slice(0, 10);
  if (iso === tomorrowISO) return "Tomorrow";
  if (iso < today) return "Overdue";
  return fmtDateShort(iso);
}