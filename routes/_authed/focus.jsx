const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";

import { useProfile } from "@/hooks/useProfile";
import { fmtMinutes, todayISO } from "@/lib/kairo";
import PageHeader from "@/components/shared/PageHeader";
import FocusTimer from "@/components/focus/FocusTimer";
import SessionList from "@/components/focus/SessionList";

export const Route = createFileRoute("/_authed/focus")({
  ssr: false,
  head: () => ({ meta: [{ title: "Focus — Kairo Salus" }] }),
  component: FocusPage,
});

function FocusPage() {
  const { profile } = useProfile();
  const [sessions, setSessions] = useState([]);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    db.entities.FocusSession.filter(
      { day: todayISO() },
      { sort: "-created_date", limit: 30 }
    ).then((page) => setSessions(page?.items ?? []));
  }, [refresh]);

  const handleComplete = useCallback(async (payload) => {
    await db.entities.FocusSession.create({
      subject: payload.subject,
      day: todayISO(),
      planned_minutes: payload.planned,
      completed_minutes: payload.minutes,
      interruptions: payload.interruptions,
      strict: payload.strict,
      started_at: payload.started_at,
      status: payload.status,
    });
    setRefresh((n) => n + 1);
    if (payload.status === "completed") {
      toast.success(`${fmtMinutes(payload.minutes)} of focus done.`);
    }
  }, []);

  const total = sessions.reduce((sum, s) => sum + (s.completed_minutes || 0), 0);
  const completedBlocks = sessions.filter((s) => s.status === "completed").length;
  const cap = profile?.daily_session_cap ?? 4;
  const goal = profile?.focus_goal_minutes ?? 90;
  const blocked = completedBlocks >= cap;
  const pct = goal > 0 ? Math.min(100, Math.round((total / goal) * 100)) : 0;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <PageHeader
        eyebrow="Focus"
        title="One block at a time."
        description="Leave everything else outside the timer. When the block ends, you stop — that's the deal."
      />

      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <FocusTimer
          defaultLength={profile?.session_length_minutes || 45}
          strictMode={!!profile?.strict_mode}
          onComplete={handleComplete}
          blocked={blocked}
          blockedMessage={`You've finished ${cap} blocks today — your daily limit. Rest is part of the work.`}
        />

        <div className="space-y-5">
          <section className="surface p-6">
            <div className="flex items-baseline justify-between">
              <p className="eyebrow">Today</p>
              <span className="num text-xs text-muted-foreground">
                {completedBlocks}/{cap} blocks
              </span>
            </div>
            <p className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-[2.3rem] leading-none num">{fmtMinutes(total)}</span>
              <span className="text-sm text-muted-foreground">of {fmtMinutes(goal)}</span>
            </p>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-700"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              {blocked
                ? "Daily limit reached. Close the laptop — tomorrow starts better when tonight ends early."
                : `${cap - completedBlocks} block${cap - completedBlocks === 1 ? "" : "s"} left today.`}
            </p>
          </section>

          <SessionList sessions={sessions} />
        </div>
      </div>
    </div>
  );
}