import { Link } from "@tanstack/react-router";

function fmt(mins) {
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  if (!h) return `${m}m`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export default function FocusSpotlight({ done = 0, goal = 90 }) {
  const pct = goal > 0 ? Math.min(100, Math.round((done / goal) * 100)) : 0;

  return (
    <section className="surface p-6 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Focus today</p>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-[2.4rem] leading-none num">{fmt(done)}</span>
            <span className="text-sm text-muted-foreground">of {fmt(goal)}</span>
          </p>
        </div>
        <Link
          to="/focus"
          className="rounded-full border border-border px-4 py-2 text-xs font-medium transition-colors hover:bg-secondary"
        >
          Open timer
        </Link>
      </div>

      <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all duration-700 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        {pct >= 100
          ? "Daily goal reached — everything after this is bonus."
          : `${fmt(Math.max(goal - done, 0))} left to hit today's goal.`}
      </p>
    </section>
  );
}