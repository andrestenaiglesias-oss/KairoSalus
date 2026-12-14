import { createFileRoute } from "@tanstack/react-router";
import { useProfile } from "@/hooks/useProfile";
import PageHeader from "@/components/shared/PageHeader";
import ChatPanel from "@/components/assistant/ChatPanel";

export const Route = createFileRoute("/_authed/assistant")({
  ssr: false,
  head: () => ({ meta: [{ title: "Assistant — Kairo Salus" }] }),
  component: AssistantPage,
});

function AssistantPage() {
  const { profile } = useProfile();

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Kairo Assistant"
        title="Ask, don't guess."
        description="Homework, a concept you missed, or a plan for tonight. It won't hand you the answer — it will help you get there."
      />
      <ChatPanel profile={profile} />
    </div>
  );
}