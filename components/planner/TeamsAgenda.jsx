import { Plus } from "lucide-react";

const pad = (value) => String(value).padStart(2, "0");

function dayLabel(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  const diff = Math.round((day - today) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

function taskFromEvent(event) {
  const start = new Date(event.start);
  const end = new Date(event.end || event.start);
  const minutes = Math.round((end - start) / 60000);
  return {
    title: event.subject,
    subject: "Teams",
    due_date: `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}`,
    scheduled_time: event.allDay ? undefined : `${pad(start.getHours())}:${pad(start.getMinutes())}`,
    duration_minutes: minutes > 0 ? minutes : 60,
    notes: event.location || undefined,
  };
}

export default function TeamsAgenda({ events, onAdd }) {
  return (
    <section className="surface p-6 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow">From your Teams calendar</p>
        <span className="text-[10.5px] text-muted-foreground">Next 7 days</span>
      </div>

      {events.length === 0 ? (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Nothing on your calendar for the next seven days. New class meetings and deadlines will
          appear here on their own.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-border/70">
          {events.slice(0, 8).map((event) => {
            const start = new Date(event.start);
            return (
              <li key={event.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground">
                    {dayLabel(start)}
                    {event.allDay ? " · All day" : ` · ${pad(start.getHours())}:${pad(start.getMinutes())}`}
                  </p>
                  <p className="mt-1 truncate text-sm">{event.subject}</p>
                  {event.location ? (
                    <p className="truncate text-xs text-muted-foreground">{event.location}</p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => onAdd(taskFromEvent(event))}
                  aria-label={`Add ${event.subject} to your plan`}
                  className="mt-1 shrink-0 rounded-full border border-border p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}