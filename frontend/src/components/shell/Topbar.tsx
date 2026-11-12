import { useLocation } from "react-router-dom";
import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import StatusDot from "./StatusDot";
import { useHealthStore } from "@/store/healthStore";
import { useShellStore } from "@/store/shellStore";

const titles: Record<string, { title: string; subtitle: string }> = {
  "/signals": {
    title: "Vessel Image Intelligence",
    subtitle: "Detection, OCR, classification and 3D reference model",
  },
  "/bucket": { title: "Bucket Status", subtitle: "Truth Store sync + verification" },
  "/health": {
    title: "System Health",
    subtitle: "Throughput, latency, ingestion, errors",
  },
  "/settings": { title: "Settings", subtitle: "Operator preferences" },
};

const titleFor = (path: string): { title: string; subtitle: string } => {
  return titles[path] ?? titles["/signals"];
};

export default function Topbar() {
  const { pathname } = useLocation();
  const wsConnected = useHealthStore((s) => s.wsConnected);
  const { title, subtitle } = titleFor(pathname);
  const toggleMobile = useShellStore((s) => s.toggleMobile);
  const toggleCollapsed = useShellStore((s) => s.toggleCollapsed);
  const collapsed = useShellStore((s) => s.collapsed);

  return (
    <header className="shrink-0 border-b border-line bg-bg-1/40 backdrop-blur-xl">
      <div className="flex h-14 items-center gap-2 px-3 sm:h-16 sm:gap-3 sm:px-4 lg:px-6">
        <button
          type="button"
          onClick={toggleMobile}
          className="btn shrink-0 p-2 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>

        <button
          type="button"
          onClick={toggleCollapsed}
          className="btn hidden shrink-0 p-2 lg:inline-flex"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>

        <div className="flex min-w-0 flex-1 flex-col leading-tight">
          <span className="truncate text-sm font-semibold tracking-wide text-fg-0 sm:text-base">
            {title}
          </span>
          <span className="hidden truncate text-[11px] text-fg-2 sm:block">{subtitle}</span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1.5 rounded-md border border-line bg-bg-2 px-2 py-1.5 sm:gap-2 sm:px-3">
            <StatusDot status={wsConnected ? "live" : "down"} />
            <span className="hidden text-2xs font-semibold uppercase tracking-[0.18em] text-fg-1 sm:inline">
              {wsConnected ? "Live" : "Offline"}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
