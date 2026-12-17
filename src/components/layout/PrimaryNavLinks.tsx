import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { isRouteActive } from "@/lib/navigation";

export interface PrimaryNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface PrimaryNavLinksProps {
  items: PrimaryNavItem[];
  pathname: string;
  layout: "desktop" | "mobile";
  onNavigate?: () => void;
}

export default function PrimaryNavLinks({ items, pathname, layout, onNavigate }: PrimaryNavLinksProps) {
  const mobile = layout === "mobile";

  return (
    <div
      className={mobile ? "grid grid-cols-2 gap-3" : "nav-dock hidden items-center rounded-full border border-white/[0.06] bg-white/[0.03] px-1.5 py-1 backdrop-blur-md lg:flex"}
      role="group"
      aria-label="Main navigation"
    >
      {items.map(({ href, label, icon: Icon }) => {
        const active = isRouteActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={mobile
              ? `flex min-h-16 flex-col items-center justify-center rounded-2xl border px-4 py-3 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${active ? "border-lime-300/30 bg-lime-300/10 text-lime-200" : "border-white/[0.05] bg-white/[0.03] text-zinc-400 hover:bg-white/[0.08] hover:text-white"}`
              : `flex items-center gap-2 rounded-full px-4 py-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${active ? "bg-white/[0.08] text-lime-200" : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"}`}
          >
            <Icon aria-hidden="true" className={mobile ? "mb-1 h-5 w-5" : "h-4 w-4"} />
            <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
          </Link>
        );
      })}
    </div>
  );
}
