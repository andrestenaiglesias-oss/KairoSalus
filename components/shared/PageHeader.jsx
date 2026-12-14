export default function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="fade-up flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1 className="display-xl mt-3">{title}</h1>
        {description ? (
          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}