const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";

import { useProfile } from "@/hooks/useProfile";
import { hoursBetween, todayISO } from "@/lib/kairo";
import PageHeader from "@/components/shared/PageHeader";
import SleepWindowEditor from "@/components/sleep/SleepWindowEditor";
import WindDownChecklist from "@/components/sleep/WindDownChecklist";
import SleepLogForm from "@/components/sleep/SleepLogForm";
import SleepHistory from "@/components/sleep/SleepHistory";

export const Route = createFileRoute("/_authed/sleep")({
  ssr: false,
  head: () => ({ meta: [{ title: "Sleep — Kairo Salus" }] }),
  component: SleepPage,
});

function SleepPage() {
  const { profile, save } = useProfile();
  const [logs, setLogs] = useState([]);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    db.entities.SleepLog.list({ sort: "-date", limit: 14 }).then((page) =>
      setLogs(page?.items ?? [])
    );
  }, [refresh]);

  const saveWindow = useCallback(
    async (patch) => {
      await save(patch);
      toast.success("Sleep window saved.");
    },
    [save]
  );

  const markWindDown = async () => {
    await save({ wind_down_done_date: todayISO() });
    toast.success("Wind-down logged. Screens down.");
  };

  const resetWindDown = async () => {
    await save({ wind_down_done_date: "2000-01-01" });
  };

  const logSleep = async (data) => {
    await db.entities.SleepLog.create(data);
    setRefresh((n) => n + 1);
    toast.success("Night saved.");
  };

  const bedtime = profile?.bedtime || "22:00";
  const wake = profile?.wake_time || "07:00";

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      <PageHeader
        eyebrow="Sleep"
        title="Rest is the study method."
        description={`Your window is ${bedtime} to ${wake} — ${hoursBetween(
          bedtime,
          wake
        )} hours. Everything else in the day is built around it.`}
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          {profile ? <SleepWindowEditor profile={profile} onSave={saveWindow} /> : null}
          {profile ? (
            <WindDownChecklist
              profile={profile}
              onComplete={markWindDown}
              onReset={resetWindDown}
            />
          ) : null}
        </div>

        <div className="space-y-5">
          {profile ? <SleepLogForm profile={profile} onSubmit={logSleep} /> : null}
          <SleepHistory logs={logs} />
        </div>
      </div>
    </div>
  );
}