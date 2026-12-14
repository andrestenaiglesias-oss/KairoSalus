const DOT = {
  focus: "bg-primary",
  teams: "bg-[hsl(205_32%_52%)]",
  rest: "bg-[hsl(38_42%_68%)]",
};

export default function RhythmList({ items = [], title = "Today's rhythm", note }) {
  return (
    <section className="surface p-6 sm:p-7">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="display-md">{title}</h2>
        {note ? <span className="text-[11px] text-muted-foreground">{note}</span> : null}
      </div>

      {items.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          Nothing planned yet. Add a task in the planner and it will show up here.
        </p>
      ) : (
        <ul className="mt-6 space-y-1">
          {items.map((item, i) => (
            <li
              key={`${item.time}-${i}`}
              className="group flex gap-4 rounded-xl px-2 py-3 transition-colors hover:bg-secondary/60"
            >
              <span className="num w-12 shrink-0 pt-0.5 text-xs text-muted-foreground">
                {item.time}
              </span>
              <span className="relative flex w-2 shrink-0 justify-center">
                <span className={`mt-1.5 h-1.5 w-1.5 rounded-full ${DOT[item.kind] || DOT.focus}`} />
                {i < items.length - 1 && (
                  <span className="absolute top-4 h-full w-px bg-border" aria-hidden="true" />
                )}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{item.title}</span>
                {item.meta ? (
                  <span className="mt-0.5 block text-xs text-muted-foreground">{item.meta}</span>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}