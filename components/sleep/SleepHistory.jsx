import { fmtDateShort } from "@/lib/kairo";

export default function SleepHistory({ logs = [] }) {
  const avg = logs.length
    ? (logs.reduce((sum, l) => sum + (l.hours_slept || 0), 0) / logs.length).toFixed(1)
    : null;

  return (
    <section className="surface p-6 sm:p-7">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="display-md">Recent nights</h2>
        {avg ? <span className="num text-xs text-muted-foreground">{avg}h average</span> : null}
      </div>

      {logs.length === 0 ? (
        <p className="mt-5 text-sm text-muted-foreground">
          Nothing logged yet. After a few nights you'll see the pattern, not just the feeling.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-border/60">
          {logs.slice(0, 7).map((log) => (
            <li key={log.id} className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <p className="num text-sm">{fmtDateShort(log.date)}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {log.bedtime} → {log.wake_time} · {log.quality}
                  {log.wind_down_done ? " · wind-down done" : ""}
                </p>
              </div>
              <span className="num shrink-0 text-sm text-muted-foreground">
                {log.hours_slept}h
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}