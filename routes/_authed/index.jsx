const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { useAuth } from "@/lib/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import { fmtDateLong, hoursBetween, todayISO, windDownFor } from "@/lib/kairo";
import Greeting from "@/components/dashboard/Greeting";
import FocusSpotlight from "@/components/dashboard/FocusSpotlight";
import RhythmList from "@/components/dashboard/RhythmList";
import SleepRing from "@/components/dashboard/SleepRing";
import AskCard from "@/components/dashboard/AskCard";
import { Image } from "@/components/ui/image";
import { KAIRO_LOGO } from "@/lib/brand";

export const Route = createFileRoute("/_authed/")({
  ssr: false,
  head: () => ({ meta: [{ title: "Today — Kairo Salus" }] }),
  component: TodayPage,
});

function TodayPage() {
  const { user } = useAuth();
  const { profile } = useProfile();
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    let alive = true;
    Promise.all([
      db.entities.Task.filter({ status: "todo" }, { sort: "due_date", limit: 40 }),
      db.entities.FocusSession.filter({ day: todayISO() }, { limit: 50 }),
    ]).then(([taskPage, sessionPage]) => {
      if (!alive) return;
      setTasks(taskPage?.items ?? []);
      setSessions(sessionPage?.items ?? []);
    });
    return () => {
      alive = false;
    };
  }, []);

  const today = todayISO();
  const firstName = (user?.full_name || "").split(" ")[0];
  const bedtime = profile?.bedtime || "22:00";
  const wake = profile?.wake_time || "07:00";
  const sleepHours = hoursBetween(bedtime, wake);
  const focusDone = sessions.reduce((sum, s) => sum + (s.completed_minutes || 0), 0);

  const dueToday = tasks
    .filter((t) => !t.due_date || t.due_date <= today)
    .sort((a, b) => (a.scheduled_time || "99:99").localeCompare(b.scheduled_time || "99:99"))
    .slice(0, 4);

  const items = dueToday.map((t) => ({
    time: t.scheduled_time || "—",
    title: t.title,
    meta: [
      t.subject,
      t.duration_minutes ? `${t.duration_minutes} min` : null,
      t.due_date && t.due_date < today ? "Overdue" : null,
    ]
      .filter(Boolean)
      .join(" · "),
    kind: "focus",
  }));

  items.push({
    time: windDownFor(bedtime),
    title: "Wind-down begins",
    meta: "Screens down, lights low",
    kind: "rest",
  });

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <div className="fade-up">
        <Image
          src={KAIRO_LOGO}
          alt="Kairo Salus — study smarter, live healthier."
          className="h-auto w-[260px] sm:w-[360px]"
          fittingType="fit"
        />
      </div>

      <Greeting
        name={firstName}
        date={fmtDateLong(today)}
        line={`Wind-down at ${windDownFor(bedtime)}, ${sleepHours} hours of sleep planned. Nothing has to be rushed.`}
      />

      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-5">
          <div className="fade-up" style={{ animationDelay: "60ms" }}>
            <FocusSpotlight done={focusDone} goal={profile?.focus_goal_minutes || 90} />
          </div>
          <div className="fade-up" style={{ animationDelay: "120ms" }}>
            <RhythmList items={items} />
          </div>
        </div>

        <div className="space-y-5">
          <div className="fade-up" style={{ animationDelay: "90ms" }}>
            <SleepRing
              bedtime={bedtime}
              wake={wake}
              hours={sleepHours}
              goal={profile?.sleep_goal_hours || 9}
            />
          </div>
          <div className="fade-up" style={{ animationDelay: "150ms" }}>
            <AskCard />
          </div>
        </div>
      </div>
    </div>
  );
}