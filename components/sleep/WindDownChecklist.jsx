import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { WIND_DOWN_STEPS, todayISO, windDownFor } from "@/lib/kairo";

export default function WindDownChecklist({ profile, onComplete, onReset }) {
  const [checked, setChecked] = useState([]);
  const doneToday = profile?.wind_down_done_date === todayISO();
  const windDown = windDownFor(profile?.bedtime || "22:00");

  const toggle = (index) => {
    setChecked((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const progress = Math.round((checked.length / WIND_DOWN_STEPS.length) * 100);

  return (
    <section className="surface p-6 sm:p-7">
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <p className="eyebrow">Wind-down · from {windDown}</p>
          <h2 className="display-md mt-2">The last 45 minutes</h2>
        </div>
        <span className="num text-xs text-muted-foreground">{progress}%</span>
      </div>

      <ul className="mt-5 space-y-1">
        {WIND_DOWN_STEPS.map((step, i) => {
          const on = checked.includes(i);
          return (
            <li key={step}>
              <button
                type="button"
                onClick={() => toggle(i)}
                className="flex w-full items-start gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-secondary/50"
              >
                <span
                  className={cn(
                    "mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border transition-colors",
                    on
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border"
                  )}
                >
                  {on ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
                </span>
                <span
                  className={cn(
                    "text-sm leading-snug",
                    on ? "text-muted-foreground line-through" : ""
                  )}
                >
                  {step}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {doneToday ? (
        <div className="mt-5 flex items-center justify-between rounded-xl bg-accent px-4 py-3">
          <p className="text-xs text-accent-foreground">Wind-down logged for tonight.</p>
          <button
            type="button"
            onClick={onReset}
            className="text-xs text-accent-foreground/70 underline underline-offset-2 hover:text-accent-foreground"
          >
            Undo
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onComplete()}
          className="mt-5 w-full rounded-full border border-primary py-3 text-sm font-medium transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          Mark tonight's wind-down done
        </button>
      )}
    </section>
  );
}