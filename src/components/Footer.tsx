import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import BrandMark from "@/components/BrandMark";

interface FooterProps { variant?: "full" | "minimal" }

const groups = [
  { title: "Explore", links: [["Discover", "/"], ["Studio", "/dashboard"], ["Idea map", "/map"], ["Leaderboard", "/leaderboard"]] },
  { title: "Community", links: [["About Inzly", "/about"], ["Latest news", "/news"], ["Careers", "/careers"], ["Messages", "/messages"]] },
  { title: "Account", links: [["Create an idea", "/create"], ["Saved ideas", "/saved"], ["Sign in", "/login"], ["Privacy", "/privacy"]] },
];

function SocialMark({ kind }: { kind: "instagram" | "linkedin" | "community" }) {
  if (kind === "instagram") return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".75" fill="currentColor" stroke="none"/></svg>;
  if (kind === "linkedin") return <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true"><path d="M5.2 8.4a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM3.5 10h3.4v10H3.5zM9 10h3.2v1.4h.1A3.5 3.5 0 0 1 15.5 9.8c3.4 0 4 2.2 4 5V20h-3.4v-4.6c0-1.1 0-2.6-1.6-2.6s-1.9 1.2-1.9 2.5V20H9z"/></svg>;
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true"><path d="M8 10h8M8 14h5M21 11.5a8.5 8.5 0 0 1-12.7 7.4L3 20l1.2-4.2A8.5 8.5 0 1 1 21 11.5Z"/></svg>;
}

export default function Footer({ variant = "minimal" }: FooterProps) {
  return (
    <footer className="inzly-footer w-full border-t border-white/10 bg-[#0b100e]">
      <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8 lg:px-10">
        <div className="grid gap-12 md:grid-cols-[1.4fr_2fr] md:gap-16">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-3 text-xl font-bold tracking-tight text-white">
              <BrandMark className="h-9 w-9 rounded-xl" />
              inzly
            </Link>
            <p className="mt-5 text-sm leading-6 text-zinc-400">A place for promising ideas to meet the people who can bring them to life.</p>
            <div className="mt-6 flex gap-2">
              <Link aria-label="Instagram" href="https://instagram.com" target="_blank" className="rounded-full border border-white/10 p-2.5 text-zinc-400 hover:border-[#d9f27e]/40 hover:text-[#d9f27e]"><SocialMark kind="instagram" /></Link>
              <Link aria-label="LinkedIn" href="https://linkedin.com" target="_blank" className="rounded-full border border-white/10 p-2.5 text-zinc-400 hover:border-[#d9f27e]/40 hover:text-[#d9f27e]"><SocialMark kind="linkedin" /></Link>
              <Link aria-label="Discord" href="https://discord.com" target="_blank" className="rounded-full border border-white/10 p-2.5 text-zinc-400 hover:border-[#d9f27e]/40 hover:text-[#d9f27e]"><SocialMark kind="community" /></Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {groups.map((group) => <div key={group.title}>
              <h2 className="text-xs font-semibold uppercase tracking-[.16em] text-zinc-500">{group.title}</h2>
              <ul className="mt-4 space-y-3">
                {group.links.map(([label, href]) => <li key={href}><Link href={href} className="group inline-flex items-center gap-1 text-sm text-zinc-300 transition-colors hover:text-[#d9f27e]">{label}<ArrowUpRight size={12} className="opacity-0 transition-opacity group-hover:opacity-100" /></Link></li>)}
              </ul>
            </div>)}
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-white/[.08] pt-5 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Inzly. Made for ideas in motion.</span>
          {variant === "full" && <Link href="/privacy" className="hover:text-zinc-200">Privacy and trust</Link>}
        </div>
      </div>
    </footer>
  );
}
