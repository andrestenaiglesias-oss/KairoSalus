import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export default function AskCard() {
  return (
    <Link
      to="/assistant"
      className="group block rounded-[22px] bg-primary p-6 text-primary-foreground transition-transform duration-300 hover:-translate-y-0.5 sm:p-7"
    >
      <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-primary-foreground/55">
        Kairo Assistant
      </p>
      <h2 className="mt-3 font-display text-[1.7rem] leading-tight">
        Stuck on something?
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-primary-foreground/65">
        Ask about homework, a concept you missed, or how to plan tonight.
      </p>
      <span className="mt-5 inline-flex items-center gap-2 text-sm text-primary-foreground/90">
        Open the assistant
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
      </span>
    </Link>
  );
}