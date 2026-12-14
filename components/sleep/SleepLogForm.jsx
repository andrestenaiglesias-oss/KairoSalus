import { useState } from "react";
import { hoursBetween, todayISO } from "@/lib/kairo";

const QUALITY = [
  { value: "poor", label: "Rough" },
  { value: "okay", label: "Okay" },
  { value: "good", label: "Good" },
];

export default function SleepLogForm({ profile, onSubmit }) {
  const [bedtime, setBedtime] = useState(profile?.bedtime || "22:00");
  const [wake, setWake] = useState(profile?.wake_time || "07:00");
  const [quality, setQuality] = useState("okay");
  const [saving, setSaving] = useState(false);

  const hours = hoursBetween(bedtime, wake);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSubmit({
      date: todayISO(),
      bedtime,
      wake_time: wake,
      hours_slept: hours,
      quality,
      wind_down_done: profile?.wind_down_done_date === todayISO(),
    });
    setSaving(false);
  };

  const field =
    "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-ring";

  return (
    <form onSubmit={submit} className="surface p-6 sm:p-7">
      <p className="eyebrow">Last night</p>
      <h2 className="display-md mt-2">Log your sleep</h2>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs text-muted-foreground">Bed</label>
          <input type="time" value={bedtime} onChange={(e) => setBedtime(e.target.value)} className={field} />
        </div>
        <div>
          <label className="mb-1.5 block text-xs text-muted-foreground">Woke</label>
          <input type="time" value={wake} onChange={(e) => setWake(e.target.value)} className={field} />
        </div>
      </div>

      <div className="mt-3">
        <label className="mb-1.5 block text-xs text-muted-foreground">How did it feel?</label>
        <div className="flex gap-2">
          {QUALITY.map((q) => (
            <button
              key={q.value}
              type="button"
              onClick={() => setQuality(q.value)}
              className={`flex-1 rounded-xl border py-2 text-sm transition-colors ${
                quality === q.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:bg-secondary"
              }`}
            >
              {q.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        That's <span className="num text-foreground">{hours} hours</span>.
      </p>

      <button
        type="submit"
        disabled={saving}
        className="mt-4 w-full rounded-full bg-primary py-3 text-sm font-medium text-primary-foreground transition-opacity disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save the night"}
      </button>
    </form>
  );
}