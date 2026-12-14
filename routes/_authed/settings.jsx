import { createFileRoute } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import PageHeader from "@/components/shared/PageHeader";
import ProfileSettings from "@/components/settings/ProfileSettings";

export const Route = createFileRoute("/_authed/settings")({
  ssr: false,
  head: () => ({ meta: [{ title: "Settings — Kairo Salus" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user, logout } = useAuth();
  const { profile, save } = useProfile();

  const handleSave = async (patch) => {
    await save(patch);
    toast.success("Saved.");
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8">
      <PageHeader
        eyebrow="Settings"
        title="Tune the rhythm."
        description="You choose the numbers. Kairo holds you to them."
      />

      <ProfileSettings profile={profile} onSave={handleSave} />

      <section className="surface flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <p className="text-sm font-medium">{user?.full_name || "Your account"}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={() => logout()}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.8} />
          Sign out
        </button>
      </section>
    </div>
  );
}