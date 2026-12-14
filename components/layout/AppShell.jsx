import { Link } from "@tanstack/react-router";
import {
  Sun,
  Timer,
  CalendarDays,
  MoonStar,
  Sparkles,
  Settings as SettingsIcon,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";
import { Image } from "@/components/ui/image";
import { KAIRO_MARK } from "@/lib/brand";

const NAV = [
  { to: "/", label: "Today", icon: Sun },
  { to: "/focus", label: "Focus", icon: Timer },
  { to: "/planner", label: "Planner", icon: CalendarDays },
  { to: "/sleep", label: "Sleep", icon: MoonStar },
  { to: "/assistant", label: "Assistant", icon: Sparkles },
];

function Wordmark() {
  return (
    <Link to="/" className="flex items-center gap-2.5 leading-none">
      <Image
        src={KAIRO_MARK}
        alt="Kairo Salus"
        className="h-8 w-8 shrink-0"
        fittingType="fit"
      />
      <span className="font-heading text-[19px] font-semibold tracking-[-0.02em]">
        <span className="text-foreground">Kairo</span>
        <span className="text-gold"> Salus</span>
      </span>
    </Link>
  );
}

export default function AppShell({ children }) {
  const { user, logout } = useAuth();
  const firstName = (user?.full_name || "").split(" ")[0] || "there";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen w-full max-w-[1440px]">
        <aside className="sticky top-0 hidden h-screen w-[250px] shrink-0 flex-col border-r border-border/70 px-7 py-9 lg:flex">
          <Wordmark />
          <nav className="mt-12 flex flex-col gap-1">
            {NAV.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: to === "/" }}
                className="group flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "bg-secondary text-foreground" }}
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={cn(
                        "h-[17px] w-[17px] transition-opacity",
                        isActive ? "opacity-100" : "opacity-55 group-hover:opacity-80"
                      )}
                      strokeWidth={1.7}
                    />
                    <span className={isActive ? "font-medium" : ""}>{label}</span>
                  </>
                )}
              </Link>
            ))}
          </nav>

          <div className="mt-auto space-y-3 border-t border-border/70 pt-5">
            <Link
              to="/settings"
              className="flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              <SettingsIcon className="h-[17px] w-[17px] opacity-55" strokeWidth={1.7} />
              Settings
            </Link>
            <div className="flex items-center justify-between gap-2 px-3.5">
              <div className="min-w-0">
                <p className="truncate text-sm">{user?.full_name || firstName}</p>
                <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
              </div>
              <button
                type="button"
                onClick={() => logout()}
                aria-label="Sign out"
                className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.7} />
              </button>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-border/70 px-5 py-4 lg:hidden">
            <Wordmark />
            <div className="flex items-center gap-1">
              <Link
                to="/settings"
                aria-label="Settings"
                className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <SettingsIcon className="h-[18px] w-[18px]" strokeWidth={1.7} />
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                aria-label="Sign out"
                className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <LogOut className="h-[18px] w-[18px]" strokeWidth={1.7} />
              </button>
            </div>
          </header>

          <main className="flex-1 px-5 pb-32 pt-8 sm:px-8 lg:px-14 lg:pb-16 lg:pt-14">
            {children}
          </main>
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/90 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-md items-stretch justify-between px-2 pb-[max(env(safe-area-inset-bottom),0.4rem)] pt-2">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-[10.5px] text-muted-foreground transition-colors"
              activeProps={{ className: "text-foreground" }}
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn("h-[19px] w-[19px]", isActive ? "opacity-100" : "opacity-50")}
                    strokeWidth={1.7}
                  />
                  <span className={isActive ? "font-medium" : ""}>{label}</span>
                </>
              )}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}