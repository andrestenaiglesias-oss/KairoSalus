import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const schema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(4000),
      })
    )
    .min(1)
    .max(12),
  student: z
    .object({
      age_band: z.string().max(20).optional(),
      bedtime: z.string().max(10).optional(),
      wake_time: z.string().max(10).optional(),
      focus_goal_minutes: z.number().optional(),
    })
    .optional(),
});

function buildPrompt(messages, student) {
  const context = [
    student?.age_band ? `Age band: ${student.age_band}` : null,
    student?.bedtime && student?.wake_time
      ? `Planned sleep window: ${student.bedtime} to ${student.wake_time}`
      : null,
    student?.focus_goal_minutes
      ? `Daily focus goal: ${student.focus_goal_minutes} minutes`
      : null,
  ]
    .filter(Boolean)
    .join("\n");

  const transcript = messages
    .slice(0, -1)
    .map((m) => `${m.role === "user" ? "Student" : "Kairo"}: ${m.content}`)
    .join("\n");

  const latest = messages[messages.length - 1];

  return `You are Kairo, the study and wellbeing assistant inside Kairo Salus, an app for students. "Kairo Salus" means "the right moment for health".

How to answer:
- Warm, calm and plain. Short paragraphs, no corporate tone, no emoji.
- Homework and study: coach the student through it with steps, hints and questions. Never write an essay, code assignment or full answer for them to copy — help them get there.
- Wellbeing: give practical, evidence-based advice on focus, breaks, screens and sleep. Never diagnose, never prescribe, never replace a doctor.
- If the student mentions serious distress, self-harm or a crisis, respond with care, take it seriously, and encourage them to speak to a trusted adult or a professional today.
- Keep most answers under 200 words unless they ask for a longer explanation.
- If you are unsure, say so plainly.

${context ? `What you know about this student:\n${context}\n` : ""}
${transcript ? `Conversation so far:\n${transcript}\n` : ""}
Student: ${latest.content}

Reply as Kairo, to the student.`;
}

export const askTutor = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(schema)
  .handler(async ({ data, context }) => {
    const prompt = buildPrompt(data.messages, data.student);
    const reply = await context
      .getBase44()
      .asServiceRole.integrations.Core.InvokeLLM({ prompt });
    const text = typeof reply === "string" ? reply : String(reply?.response ?? "");
    return { reply: text.trim() };
  });