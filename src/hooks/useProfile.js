const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useCallback, useEffect, useState } from "react";

import { DEFAULT_PROFILE } from "@/lib/kairo";

export function useProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const page = await db.entities.StudentProfile.list({
      sort: "-created_date",
      limit: 1,
    });
    const existing = page?.items?.[0];
    if (existing) {
      setProfile(existing);
    } else {
      const created = await db.entities.StudentProfile.create(DEFAULT_PROFILE);
      setProfile(created);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = useCallback(
    async (patch) => {
      if (!profile) return null;
      await db.entities.StudentProfile.update(profile.id, patch);
      setProfile((prev) => ({ ...prev, ...patch }));
      return true;
    },
    [profile]
  );

  return { profile, loading, save, reload: load };
}