import { useState } from "react";
import { AGE_BANDS, bedtimeFor, recommendedHours, hoursBetween } from "@/lib/kairo";

export default function SleepWindowEditor({ profile, onSave }) {
  const [wake, setWake] = useState(profile?.wake_time || "07:00");
  const [band, setBand] = useState(profile?.age_band || "14-17");
  const [hours, setHours] = useState(profile?.sleep_goal_hours || recommendedHours(band));
  const [saving, setSaving] = useState(false);

  const bedtime = bedtimeFor(wake, hours);
  const actual = hoursBetween(bedtime, wake);

  const pickBand = (value) => {
    setBand(value);
    setHours(recommendedHours(value));
  };

  const save = async () => {
    setSaving(true);
    await onSave({
      age_band: band,
      wake_time: wake,
      sleep_goal_hours: Number(hours),
      bedtime,
    });
    setSaving(false);
  };

  const field =
    "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-ring";

  return (
    <section className="surface p-6 sm:p-7">
      <p className="eyebrow">Sleep window</p>
      <h2 className="display-md mt-2">
        In bed by <span className="num italic">{bedtime}</span>
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        That gives you {actual} hours. A developing brain needs it — this is the framework, not a
        suggestion.
      </p>

      <div className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-xs text-muted-foreground">My age</label>
          <div className="flex gap-2">
            {AGE_BANDS.map((b) => (
              <button
                key={b.value}
                type="button"
                onClick={() => pickBand(b.value)}
                className={`flex-1 rounded-xl border py-2 text-sm transition-colors ${
                  band === b.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:bg-secondary"
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs text-muted-foreground">I wake at</label>
            <input type="time" value={wake} onChange={(e) => setWake(e.target.value)} className={field} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs text-muted-foreground">Hours of sleep</label>
            <input
              type="number"
              min="6"
              max="12"
              step="0.5"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className={field}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="w-full rounded-full bg-primary py-3 text-sm font-medium text-primary-foreground transition-opacity disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save my window"}
        </button>
      </div>
    </section>
  );
}