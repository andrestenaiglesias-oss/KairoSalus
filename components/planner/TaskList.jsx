import { Check, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { dayLabel, fmtMinutes } from "@/lib/kairo";

function Row({ task, onToggle, onDelete }) {
  const done = task.status === "done";
  const meta = [
    task.subject,
    task.scheduled_time,
    task.duration_minutes ? fmtMinutes(task.duration_minutes) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <li className="group flex items-start gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-secondary/50">
      <button
        type="button"
        onClick={() => onToggle(task)}
        aria-label={done ? "Mark as not done" : "Mark as done"}
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
          done
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border hover:border-ring"
        )}
      >
        {done ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "truncate text-sm",
            done ? "text-muted-foreground line-through" : "font-medium"
          )}
        >
          {task.title}
        </p>
        {meta ? <p className="mt-0.5 truncate text-xs text-muted-foreground">{meta}</p> : null}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {!done && task.due_date ? (
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10.5px]",
              dayLabel(task.due_date) === "Overdue"
                ? "bg-destructive/10 text-destructive"
                : "bg-muted text-muted-foreground"
            )}
          >
            {dayLabel(task.due_date)}
          </span>
        ) : null}
        <button
          type="button"
          onClick={() => onDelete(task)}
          aria-label="Delete task"
          className="rounded-full p-1.5 text-muted-foreground opacity-0 transition-opacity hover:text-destructive focus:opacity-100 group-hover:opacity-100"
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.8} />
        </button>
      </div>
    </li>
  );
}

export default function TaskList({ groups = [], onToggle, onDelete }) {
  const visible = groups.filter((g) => g.items.length > 0);

  if (visible.length === 0) {
    return (
      <section className="surface p-8 text-center">
        <p className="font-display text-xl">An empty plan</p>
        <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
          Add the first thing you have to do. Small, specific and today is better than perfect.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-5">
      {visible.map((group) => (
        <section key={group.key} className="surface p-5 sm:p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              {group.label}
            </h2>
            <span className="num text-[11px] text-muted-foreground">{group.items.length}</span>
          </div>
          <ul className="mt-2 divide-y divide-border/60">
            {group.items.map((task) => (
              <Row key={task.id} task={task} onToggle={onToggle} onDelete={onDelete} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}