import { Link } from "@tanstack/react-router";

const R = 52;
const C = 2 * Math.PI * R;

export default function SleepRing({ bedtime = "22:00", wake = "07:00", hours = 9, goal = 9 }) {
  const pct = goal > 0 ? Math.min(1, hours / goal) : 0;

  return (
    <section className="surface p-6 sm:p-7">
      <div className="flex items-baseline justify-between gap-3">
        <p className="eyebrow">Sleep window</p>
        <Link to="/sleep" className="text-[11px] text-muted-foreground hover:text-foreground">
          Adjust
        </Link>
      </div>

      <div className="mt-5 flex items-center gap-5">
        <div className="relative h-[124px] w-[124px] shrink-0">
          <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
            <circle cx="64" cy="64" r={R} fill="none" stroke="hsl(var(--muted))" strokeWidth="7" />
            <circle
              cx="64"
              cy="64"
              r={R}
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - pct)}
              className="transition-all duration-700 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-3xl leading-none num">{hours}</span>
            <span className="mt-1 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              hours
            </span>
          </div>
        </div>

        <div className="min-w-0 space-y-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Bed</p>
            <p className="num text-lg">{bedtime}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Wake</p>
            <p className="num text-lg">{wake}</p>
          </div>
        </div>
      </div>

      <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
        Screens down 45 minutes before bed. Your brain keeps building until morning.
      </p>
    </section>
  );
}