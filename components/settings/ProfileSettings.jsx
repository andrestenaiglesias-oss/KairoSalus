import { useEffect, useState } from "react";
import { AGE_BANDS, recommendedHours } from "@/lib/kairo";

const field =
  "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-ring";

export default function ProfileSettings({ profile, onSave }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({
        age_band: profile.age_band || "14-17",
        wake_time: profile.wake_time || "07:00",
        bedtime: profile.bedtime || "22:00",
        sleep_goal_hours: profile.sleep_goal_hours ?? 9,
        focus_goal_minutes: profile.focus_goal_minutes ?? 90,
        session_length_minutes: profile.session_length_minutes ?? 45,
        break_minutes: profile.break_minutes ?? 10,
        daily_session_cap: profile.daily_session_cap ?? 4,
        strict_mode: !!profile.strict_mode,
      });
    }
  }, [profile?.id]);

  if (!form) return null;

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const save = async () => {
    setSaving(true);
    await onSave({
      ...form,
      sleep_goal_hours: Number(form.sleep_goal_hours),
      focus_goal_minutes: Number(form.focus_goal_minutes),
      session_length_minutes: Number(form.session_length_minutes),
      break_minutes: Number(form.break_minutes),
      daily_session_cap: Number(form.daily_session_cap),
    });
    setSaving(false);
  };

  return (
    <section className="surface p-6 sm:p-8">
      <h2 className="display-md">Your rhythm</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        These numbers decide when Kairo tells you to work and when it tells you to stop.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs text-muted-foreground">Age</label>
          <div className="flex gap-2">
            {AGE_BANDS.map((b) => (
              <button
                key={b.value}
                type="button"
                onClick={() => {
                  set("age_band", b.value);
                  set("sleep_goal_hours", recommendedHours(b.value));
                }}
                className={`flex-1 rounded-xl border py-2 text-sm transition-colors ${
                  form.age_band === b.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:bg-secondary"
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs text-muted-foreground">Wake up</label>
          <input
            type="time"
            value={form.wake_time}
            onChange={(e) => set("wake_time", e.target.value)}
            className={field}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs text-muted-foreground">Bedtime</label>
          <input
            type="time"
            value={form.bedtime}
            onChange={(e) => set("bedtime", e.target.value)}
            className={field}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs text-muted-foreground">Sleep goal (hours)</label>
          <input
            type="number"
            min="6"
            max="12"
            step="0.5"
            value={form.sleep_goal_hours}
            onChange={(e) => set("sleep_goal_hours", e.target.value)}
            className={field}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs text-muted-foreground">
            Daily focus goal (minutes)
          </label>
          <input
            type="number"
            min="15"
            step="15"
            value={form.focus_goal_minutes}
            onChange={(e) => set("focus_goal_minutes", e.target.value)}
            className={field}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs text-muted-foreground">
            Block length (minutes)
          </label>
          <input
            type="number"
            min="10"
            step="5"
            value={form.session_length_minutes}
            onChange={(e) => set("session_length_minutes", e.target.value)}
            className={field}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs text-muted-foreground">
            Daily block limit
          </label>
          <input
            type="number"
            min="1"
            max="10"
            value={form.daily_session_cap}
            onChange={(e) => set("daily_session_cap", e.target.value)}
            className={field}
          />
        </div>

        <div className="sm:col-span-2">
          <button
            type="button"
            onClick={() => set("strict_mode", !form.strict_mode)}
            className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
              form.strict_mode ? "border-primary bg-secondary" : "border-border"
            }`}
          >
            <span>
              <span className="block text-sm">Strict focus</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                Leaving the timer pauses the block.
              </span>
            </span>
            <span
              className={`ml-4 h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors ${
                form.strict_mode ? "bg-primary" : "bg-muted"
              }`}
            >
              <span
                className={`block h-4 w-4 rounded-full bg-white transition-transform ${
                  form.strict_mode ? "translate-x-4" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={save}
        disabled={saving}
        className="mt-6 w-full rounded-full bg-primary py-3 text-sm font-medium text-primary-foreground transition-opacity disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save changes"}
      </button>
    </section>
  );
}