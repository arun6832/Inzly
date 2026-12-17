"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, LayoutDashboard, LogOut, MapPin, Menu, MessageSquare, Rocket, Trophy, User, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import BrandMark from "@/components/BrandMark";
import GlobalSearch from "@/components/GlobalSearch";
import PrimaryNavLinks from "@/components/layout/PrimaryNavLinks";
import ProfileMenu from "@/components/layout/ProfileMenu";

const navLinks = [
  { href: "/dashboard", label: "Studio", icon: LayoutDashboard },
  { href: "/map", label: "Map", icon: MapPin },
  { href: "/leaderboard", label: "Rank", icon: Trophy },
  { href: "/messages", label: "Chats", icon: MessageSquare },
  { href: "/saved", label: "Saved", icon: Heart },
];

export default function Navbar() {
  const { user, userData, signOut } = useAuth();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuPathname, setMobileMenuPathname] = useState<string | null>(null);
  const [profileMenuPathname, setProfileMenuPathname] = useState<string | null>(null);
  const mobileMenuOpen = pathname !== null && mobileMenuPathname === pathname;
  const profileMenuOpen = pathname !== null && profileMenuPathname === pathname;
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const closeMobileMenu = useCallback(() => setMobileMenuPathname(null), []);
  const closeProfileMenu = useCallback(() => setProfileMenuPathname(null), []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMobileMenu();
        mobileMenuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [closeMobileMenu, mobileMenuOpen]);

  const username = userData?.username || "user";
  const profileHref = `/user/${userData?.username || user?.uid}`;
  const initials = userData?.name
    ? userData.name.split(" ").map((word: string) => word[0]).slice(0, 2).join("").toUpperCase()
    : (userData?.username?.[0] || "?").toUpperCase();

  return (
    <nav aria-label="Inzly" className={`sticky top-0 z-[100] w-full transition-all duration-300 ${scrolled ? "bg-[#050507]/90 py-2 backdrop-blur-2xl" : "bg-transparent py-3"}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-12 items-center justify-between sm:h-14">
          <Link href="/" aria-label="Inzly home" onClick={closeMobileMenu} className="group flex shrink-0 items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-200">
            <BrandMark className="h-10 w-10 rounded-[13px] transition-transform duration-300 group-hover:scale-105" />
            <span className="hidden text-xl font-black tracking-tight text-white transition-colors group-hover:text-lime-200 sm:block">inzly</span>
          </Link>

          {user && <PrimaryNavLinks items={navLinks} pathname={pathname} layout="desktop" />}

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden w-40 md:block lg:w-48 xl:w-64"><GlobalSearch /></div>
            <div className="md:hidden"><GlobalSearch /></div>

            {user ? (
              <div className="flex items-center gap-2">
                <Link href="/create" className="hidden min-h-11 items-center rounded-full bg-white px-5 text-xs font-bold text-black transition-colors hover:bg-lime-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-200 sm:inline-flex">
                  Post Idea
                </Link>
                <Link href="/create" aria-label="Post an idea" className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-lime-200 text-zinc-950 transition-colors hover:bg-lime-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-200 sm:hidden">
                  <Rocket aria-hidden="true" className="h-4 w-4" />
                </Link>
                <ProfileMenu
                  username={username}
                  profileHref={profileHref}
                  initials={initials}
                  open={profileMenuOpen}
                  onToggle={() => setProfileMenuPathname((current) => current === pathname ? null : pathname)}
                  onClose={closeProfileMenu}
                  onSignOut={() => { void signOut(); closeProfileMenu(); }}
                />
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="hidden min-h-11 items-center rounded-full px-4 text-xs font-bold text-zinc-300 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-200 sm:inline-flex">Log In</Link>
                <Link href="/signup" className="inline-flex min-h-11 items-center rounded-full bg-lime-200 px-5 text-xs font-bold text-zinc-950 transition-colors hover:bg-lime-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-200">Join</Link>
              </div>
            )}

            <button
              ref={mobileMenuButtonRef}
              type="button"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls={mobileMenuOpen ? "mobile-navigation-panel" : undefined}
              onClick={() => setMobileMenuPathname((current) => current === pathname ? null : pathname)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.04] text-zinc-200 transition-colors hover:bg-white/[0.09] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-200 lg:hidden"
            >
              {mobileMenuOpen ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation-panel"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className="absolute left-0 top-full z-[90] w-full border-b border-white/[0.08] bg-[#0d1210]/[0.98] px-4 py-4 shadow-2xl backdrop-blur-2xl lg:hidden"
          >
            {user ? (
              <div className="mx-auto max-w-7xl space-y-3">
                <PrimaryNavLinks items={navLinks} pathname={pathname} layout="mobile" onNavigate={closeMobileMenu} />
                <Link href={profileHref} onClick={closeMobileMenu} className="flex min-h-11 items-center gap-3 rounded-2xl border border-lime-200/15 bg-lime-200/[0.07] p-3 text-sm font-semibold text-lime-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-200">
                  <User aria-hidden="true" className="h-5 w-5" /> My account
                </Link>
                <button type="button" onClick={() => { void signOut(); closeMobileMenu(); }} className="flex min-h-11 w-full items-center justify-center gap-3 rounded-2xl border border-red-400/15 bg-red-400/[0.05] p-3 text-sm font-semibold text-red-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300">
                  <LogOut aria-hidden="true" className="h-5 w-5" /> Sign out
                </button>
              </div>
            ) : (
              <div className="mx-auto flex max-w-7xl flex-col gap-3">
                <Link href="/signup" onClick={closeMobileMenu} className="flex min-h-11 items-center justify-center rounded-xl bg-lime-200 px-4 text-sm font-bold text-zinc-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-200">Create account</Link>
                <Link href="/login" onClick={closeMobileMenu} className="flex min-h-11 items-center justify-center rounded-xl border border-white/10 px-4 text-sm font-semibold text-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-200">Log in</Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
