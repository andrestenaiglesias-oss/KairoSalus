import { fmtMinutes } from "@/lib/kairo";

export default function SessionList({ sessions = [] }) {
  return (
    <section className="surface p-6 sm:p-7">
      <h2 className="display-md">Today's blocks</h2>

      {sessions.length === 0 ? (
        <p className="mt-5 text-sm text-muted-foreground">
          No blocks yet. Your first one is the hardest — after that it's just rhythm.
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-border/70">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm">{s.subject || "Focus block"}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {s.status === "ended_early" ? "Ended early" : "Completed"}
                  {s.interruptions ? ` · ${s.interruptions} interruption${s.interruptions > 1 ? "s" : ""}` : ""}
                </p>
              </div>
              <span className="num shrink-0 text-sm text-muted-foreground">
                {fmtMinutes(s.completed_minutes || 0)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}