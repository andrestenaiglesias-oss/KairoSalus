import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Pause, ShieldCheck, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { fmtMinutes } from "@/lib/kairo";

const PRESETS = [25, 45, 60];

function clock(totalSeconds) {
  const s = Math.max(0, totalSeconds);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export default function FocusTimer({
  defaultLength = 45,
  strictMode = false,
  onComplete,
  blocked = false,
  blockedMessage,
}) {
  const [minutes, setMinutes] = useState(defaultLength);
  const [subject, setSubject] = useState("");
  const [status, setStatus] = useState("idle");
  const [remaining, setRemaining] = useState(defaultLength * 60);
  const [endsAt, setEndsAt] = useState(null);
  const [interruptions, setInterruptions] = useState(0);
  const [result, setResult] = useState(null);
  const firedRef = useRef(false);
  const startedRef = useRef(null);

  const latest = useRef({ minutes, remaining, subject, interruptions, strictMode });
  latest.current = { minutes, remaining, subject, interruptions, strictMode };

  const finish = useCallback(
    (completed) => {
      if (firedRef.current) return;
      firedRef.current = true;
      const state = latest.current;
      const elapsed = completed
        ? state.minutes
        : Math.max(1, Math.round((state.minutes * 60 - state.remaining) / 60));
      const payload = {
        minutes: elapsed,
        planned: state.minutes,
        subject: state.subject.trim() || "Focus block",
        interruptions: state.interruptions,
        strict: state.strictMode,
        status: completed ? "completed" : "ended_early",
        started_at: startedRef.current,
      };
      setStatus("done");
      setResult(payload);
      if (onComplete) onComplete(payload);
    },
    [onComplete]
  );

  useEffect(() => {
    if (status !== "running" || !endsAt) return;
    const tick = () => {
      const left = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) finish(true);
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [status, endsAt, finish]);

  useEffect(() => {
    if (status !== "running") return;
    const onVisibility = () => {
      if (!document.hidden) return;
      setInterruptions((n) => n + 1);
      if (strictMode) setStatus("paused");
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [status, strictMode]);

  const start = () => {
    firedRef.current = false;
    setResult(null);
    setInterruptions(0);
    setRemaining(minutes * 60);
    startedRef.current = new Date().toISOString();
    setEndsAt(Date.now() + minutes * 60 * 1000);
    setStatus("running");
  };

  const pause = () => {
    setStatus("paused");
    setEndsAt(null);
  };

  const resume = () => {
    setEndsAt(Date.now() + remaining * 1000);
    setStatus("running");
  };

  const reset = () => {
    firedRef.current = false;
    setStatus("idle");
    setResult(null);
    setRemaining(minutes * 60);
    setEndsAt(null);
    setInterruptions(0);
  };

  const changeLength = (value) => {
    setMinutes(value);
    setRemaining(value * 60);
  };

  const pct =
    minutes > 0 ? Math.min(1, 1 - remaining / (minutes * 60)) : 0;
  const running = status === "running" || status === "paused";

  if (blocked) {
    return (
      <section className="surface flex min-h-[320px] flex-col items-center justify-center p-8 text-center">
        <ShieldCheck className="h-7 w-7 text-muted-foreground" strokeWidth={1.5} />
        <h2 className="display-md mt-4">Today's limit is reached</h2>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
          {blockedMessage ||
            "You've used every focus block for today. Rest is part of the work — come back tomorrow."}
        </p>
      </section>
    );
  }

  if (status === "done" && result) {
    return (
      <section className="surface flex min-h-[320px] flex-col items-center justify-center p-8 text-center">
        <p className="eyebrow">{result.status === "completed" ? "Block complete" : "Ended early"}</p>
        <p className="mt-4 font-display text-5xl leading-none num">{fmtMinutes(result.minutes)}</p>
        <p className="mt-3 text-sm text-muted-foreground">{result.subject}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {result.interruptions === 0
            ? "No interruptions. That's the whole point."
            : `${result.interruptions} interruption${result.interruptions > 1 ? "s" : ""} logged.`}
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-0.5"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.8} />
          Start another
        </button>
      </section>
    );
  }

  return (
    <section className="surface p-6 sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow">Focus block</p>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px]",
            strictMode ? "bg-secondary text-foreground" : "bg-muted text-muted-foreground"
          )}
        >
          <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.8} />
          {strictMode ? "Strict" : "Gentle"}
        </span>
      </div>

      <div className="relative mx-auto mt-6 h-[210px] w-[210px]">
        <svg viewBox="0 0 220 220" className="h-full w-full -rotate-90">
          <circle cx="110" cy="110" r="96" fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
          <circle
            cx="110"
            cy="110"
            r="96"
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 96}
            strokeDashoffset={2 * Math.PI * 96 * (1 - pct)}
            className="transition-all duration-500 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-[2.9rem] leading-none num">
            {clock(running ? remaining : minutes * 60)}
          </span>
          <span className="mt-2 text-[10.5px] uppercase tracking-[0.18em] text-muted-foreground">
            {status === "paused" ? "paused" : running ? "remaining" : "ready"}
          </span>
        </div>
      </div>

      {!running ? (
        <>
          <div className="mt-7 flex justify-center gap-2">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => changeLength(p)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-xs transition-colors",
                  minutes === p
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:bg-secondary"
                )}
              >
                {p} min
              </button>
            ))}
          </div>

          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="What are you working on?"
            className="mt-4 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-ring"
          />

          <button
            type="button"
            onClick={start}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3.5 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-0.5"
          >
            <Play className="h-4 w-4" strokeWidth={2} />
            Begin {minutes} minutes
          </button>
        </>
      ) : (
        <div className="mt-7 space-y-3">
          <div className="flex gap-2">
            {status === "running" ? (
              <button
                type="button"
                onClick={pause}
                className="flex flex-1 items-center justify-center gap-2 rounded-full border border-border py-3 text-sm transition-colors hover:bg-secondary"
              >
                <Pause className="h-4 w-4" strokeWidth={2} />
                Pause
              </button>
            ) : (
              <button
                type="button"
                onClick={resume}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-medium text-primary-foreground"
              >
                <Play className="h-4 w-4" strokeWidth={2} />
                Resume
              </button>
            )}
            <button
              type="button"
              onClick={() => finish(false)}
              className="flex-1 rounded-full border border-border py-3 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              End block
            </button>
          </div>
          <p className="text-center text-xs text-muted-foreground">
            {strictMode
              ? "Strict mode: leaving this tab pauses the block and counts as an interruption."
              : "Gentle mode: leaving this tab counts as an interruption."}
          </p>
        </div>
      )}
    </section>
  );
}