import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, MessageSquare, Stethoscope, Sprout, Settings, UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, disabled: false },
  { to: "/chat", label: "RAG Chat", icon: MessageSquare, disabled: false },
  { to: "/diagnose", label: "Diagnosis", icon: Stethoscope, disabled: false },
  { to: "/upload", label: "Upload", icon: UploadCloud, disabled: false },
];

export function Sidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <aside className="w-60 shrink-0 border-r border-border/60 bg-sidebar/80 backdrop-blur flex flex-col p-4 gap-6">
      <Link to="/" className="flex items-center gap-3 px-2 pt-2">
        <div className="size-9 rounded-xl bg-gradient-to-br from-primary to-secondary grid place-items-center text-primary-foreground shadow-glow">
          <Sprout className="size-5" strokeWidth={2.5} />
        </div>
        <div className="leading-tight">
          <div className="font-semibold tracking-tight">AgriSense AI</div>
          <div className="text-[11px] text-muted-foreground">Harvest Intelligence</div>
        </div>
      </Link>

      <nav className="flex flex-col gap-1">
        <TooltipProvider>
          {nav.map(({ to, label, icon: Icon, disabled }) => {
            const active = pathname === to;
            const item = (
              <Link
                key={to}
                to={to}
                aria-disabled={disabled}
                tabIndex={disabled ? -1 : 0}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                  disabled
                    ? "text-muted-foreground opacity-50 pointer-events-none"
                    : active
                      ? "bg-sidebar-accent text-foreground glow-ring"
                      : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
                )}
                onClick={(e) => {
                  if (disabled) e.preventDefault();
                }}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            );
            return disabled ? (
              <Tooltip key={to}>
                <TooltipTrigger asChild>{item}</TooltipTrigger>
                <TooltipContent>Coming soon</TooltipContent>
              </Tooltip>
            ) : (
              <div key={to}>{item}</div>
            );
          })}
        </TooltipProvider>
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        <button className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/60 transition-colors">
          <Settings className="size-4" />
          Settings
        </button>
      </div>
    </aside>
  );
}
