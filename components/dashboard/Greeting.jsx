import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

export default function Greeting({ name, date, line, ctaLabel = "Start focus", ctaTo = "/focus" }) {
  return (
    <div className="fade-up flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="eyebrow">{date}</p>
        <h1 className="display-xl mt-3">
          {name ? (
            <>
              Good day, <span className="italic">{name}</span>.
            </>
          ) : (
            "Your day, in rhythm."
          )}
        </h1>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted-foreground">{line}</p>
      </div>
      <Link
        to={ctaTo}
        className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-transform duration-300 hover:-translate-y-0.5 sm:self-auto"
      >
        {ctaLabel}
        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </Link>
    </div>
  );
}