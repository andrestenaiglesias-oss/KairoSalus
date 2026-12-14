import { useState } from "react";
import { todayISO } from "@/lib/kairo";

const PRIORITIES = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

export default function TaskForm({ onSubmit, onCancel }) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [dueDate, setDueDate] = useState(todayISO());
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState("30");
  const [priority, setPriority] = useState("medium");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    const payload = {
      title: title.trim(),
      duration_minutes: Number(duration) || 30,
      priority,
      status: "todo",
    };
    if (subject.trim()) payload.subject = subject.trim();
    if (dueDate) payload.due_date = dueDate;
    if (time) payload.scheduled_time = time;
    await onSubmit(payload);
    setSaving(false);
  };

  const field =
    "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-ring";

  return (
    <form onSubmit={submit} className="surface space-y-3 p-6 sm:p-7">
      <h2 className="display-md">New task</h2>

      <input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What needs doing?"
        className={field}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject"
          className={field}
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className={field}
        >
          {PRIORITIES.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label} priority
            </option>
          ))}
        </select>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className={field}
        />
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className={field}
        />
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs text-muted-foreground">Minutes</label>
          <input
            type="number"
            min="5"
            step="5"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className={field}
          />
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={!title.trim() || saving}
          className="flex-1 rounded-full bg-primary py-3 text-sm font-medium text-primary-foreground transition-opacity disabled:opacity-50"
        >
          {saving ? "Adding…" : "Add to plan"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-border px-5 py-3 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}