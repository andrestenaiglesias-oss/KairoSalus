const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { fmtMinutes, todayISO } from "@/lib/kairo";
import PageHeader from "@/components/shared/PageHeader";
import TaskForm from "@/components/planner/TaskForm";
import TaskList from "@/components/planner/TaskList";
import TeamsSync from "@/components/planner/TeamsSync";
import TeamsAgenda from "@/components/planner/TeamsAgenda";
import { useTeamsCalendar } from "@/hooks/useTeamsCalendar";

export const Route = createFileRoute("/_authed/planner")({
  ssr: false,
  head: () => ({ meta: [{ title: "Planner — Kairo Salus" }] }),
  component: PlannerPage,
});

function PlannerPage() {
  const [tasks, setTasks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const teams = useTeamsCalendar();

  const load = useCallback(async () => {
    const page = await db.entities.Task.list({ sort: "due_date", limit: 100 });
    setTasks(page?.items ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addTask = async (data) => {
    await db.entities.Task.create(data);
    setShowForm(false);
    await load();
    toast.success("Added to your plan.");
  };

  const addFromTeams = async (data) => {
    await db.entities.Task.create(data);
    await load();
    toast.success("Added from your Teams calendar.");
  };

  const toggle = async (task) => {
    await db.entities.Task.update(task.id, {
      status: task.status === "done" ? "todo" : "done",
    });
    await load();
  };

  const remove = async (task) => {
    await db.entities.Task.delete(task.id);
    await load();
  };

  const today = todayISO();

  const groups = useMemo(() => {
    const open = tasks.filter((t) => t.status !== "done");
    return [
      {
        key: "overdue",
        label: "Overdue",
        items: open.filter((t) => t.due_date && t.due_date < today),
      },
      {
        key: "today",
        label: "Today",
        items: open.filter((t) => !t.due_date || t.due_date === today),
      },
      {
        key: "upcoming",
        label: "Upcoming",
        items: open.filter((t) => t.due_date && t.due_date > today),
      },
      { key: "done", label: "Done", items: tasks.filter((t) => t.status === "done") },
    ];
  }, [tasks, today]);

  const plannedToday = groups
    .find((g) => g.key === "today")
    ?.items.reduce((sum, t) => sum + (t.duration_minutes || 0), 0);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <PageHeader
        eyebrow="Planner"
        title="Everything, in order."
        description="Tasks, times and lengths in one place. Once it's written down it stops living in your head."
        action={
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-0.5"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            New task
          </button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          {showForm ? (
            <TaskForm onSubmit={addTask} onCancel={() => setShowForm(false)} />
          ) : null}
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading your plan…</p>
          ) : (
            <TaskList groups={groups} onToggle={toggle} onDelete={remove} />
          )}
        </div>

        <div className="space-y-5">
          <section className="surface p-6 sm:p-7">
            <p className="eyebrow">Planned today</p>
            <p className="mt-3 font-display text-[2.2rem] leading-none num">
              {fmtMinutes(plannedToday || 0)}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Keep it under two hours of real work. Anything more is a wish, not a plan.
            </p>
          </section>
          <TeamsSync
            connected={teams.connected}
            loading={teams.loading}
            signedIn={teams.signedIn}
            error={teams.error}
            onConnect={teams.connect}
            onDisconnect={teams.disconnect}
          />
          {teams.connected ? <TeamsAgenda events={teams.events} onAdd={addFromTeams} /> : null}
        </div>
      </div>
    </div>
  );
}