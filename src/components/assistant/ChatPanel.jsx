const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUp } from "lucide-react";
import { toast } from "sonner";

import { askTutor } from "@/lib/aiTutor";
import { cn } from "@/lib/utils";

const PROMPTS = [
  "Explain photosynthesis like I'm 15",
  "I can't focus for more than 10 minutes",
  "Help me plan tonight's revision",
  "Why do I feel tired every morning?",
];

export default function ChatPanel({ profile }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);
  const ask = useServerFn(askTutor);

  useEffect(() => {
    let alive = true;
    db.entities.AssistantMessage.list({ sort: "created_date", limit: 60 })
      .then((page) => {
        if (alive) setMessages(page?.items ?? []);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, sending]);

  const send = async (text) => {
    const content = (text ?? input).trim();
    if (!content || sending) return;
    setInput("");
    setSending(true);

    const optimistic = { id: `tmp-${Date.now()}`, role: "user", content };
    const history = [...messages, optimistic];
    setMessages(history);

    try {
      await db.entities.AssistantMessage.create({ role: "user", content });

      const res = await ask({
        data: {
          messages: history
            .filter((m) => m.content)
            .slice(-12)
            .map((m) => ({ role: m.role, content: m.content })),
          student: profile
            ? {
                age_band: profile.age_band,
                bedtime: profile.bedtime,
                wake_time: profile.wake_time,
                focus_goal_minutes: profile.focus_goal_minutes,
              }
            : undefined,
        },
      });

      const reply = (res?.reply || "").trim();
      if (!reply) throw new Error("empty reply");

      const saved = await db.entities.AssistantMessage.create({
        role: "assistant",
        content: reply,
      });
      setMessages((prev) => [...prev, saved]);
    } catch {
      toast.error("Kairo couldn't answer just now. Try again in a moment.");
      setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="surface flex h-[calc(100vh-13rem)] min-h-[420px] flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading your conversation…</p>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col justify-center">
            <p className="font-display text-2xl leading-snug">
              Ask anything — a concept, a problem, or why you're exhausted.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => send(p)}
                  className="rounded-full border border-border px-3.5 py-2 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed",
                    m.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-foreground"
                  )}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {sending ? (
              <div className="flex justify-start">
                <div className="rounded-2xl bg-secondary px-4 py-3 text-sm text-muted-foreground">
                  Thinking…
                </div>
              </div>
            ) : null}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="border-t border-border/70 p-4 sm:p-5"
      >
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            rows={1}
            placeholder="Ask Kairo…"
            className="max-h-32 min-h-[46px] w-full resize-none rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-ring"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            aria-label="Send"
            className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-40"
          >
            <ArrowUp className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>
      </form>
    </section>
  );
}