"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, LogOut, Settings, User } from "lucide-react";

interface ProfileMenuProps {
  username: string;
  profileHref: string;
  initials: string;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  onSignOut: () => void;
}

export default function ProfileMenu({ username, profileHref, initials, open, onToggle, onClose, onSignOut }: ProfileMenuProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) onClose();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, open]);

  return (
    <div className="relative" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Open profile menu for @${username}`}
        aria-controls={open ? "profile-menu" : undefined}
        aria-expanded={open}
        onClick={onToggle}
        className="flex min-h-11 items-center gap-2 rounded-full border border-white/[0.06] bg-white/[0.03] p-1 pl-1 pr-2 transition-colors hover:bg-white/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-200"
      >
        <span aria-hidden="true" className="navbar-avatar flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-[10px] font-black text-white shadow-inner">
          {initials}
        </span>
        <ChevronDown aria-hidden="true" className={`h-3.5 w-3.5 text-zinc-500 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="profile-menu"
            role="group"
            aria-label="Profile links and actions"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            className="absolute right-0 z-[110] mt-2 w-52 overflow-hidden rounded-2xl border border-white/10 bg-[#0B0B0F]/95 py-1 shadow-2xl backdrop-blur-xl"
          >
            <div className="mb-1 border-b border-white/5 px-4 py-3">
              <p className="mb-0.5 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Signed in as</p>
              <p className="truncate text-xs font-bold text-white">@{username}</p>
            </div>
            <Link href={profileHref} onClick={onClose} className="flex min-h-11 w-full items-center gap-3 px-4 py-2.5 text-xs font-bold text-zinc-400 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px]">
              <User aria-hidden="true" className="h-4 w-4" /> Profile
            </Link>
            <Link href="/settings" onClick={onClose} className="flex min-h-11 w-full items-center gap-3 px-4 py-2.5 text-xs font-bold text-zinc-400 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px]">
              <Settings aria-hidden="true" className="h-4 w-4" /> Settings
            </Link>
            <button type="button" onClick={onSignOut} className="mt-1 flex min-h-11 w-full items-center gap-3 border-t border-white/5 px-4 py-2.5 text-left text-xs font-bold text-red-400/80 transition-colors hover:bg-red-500/5 hover:text-red-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px]">
              <LogOut aria-hidden="true" className="h-4 w-4" /> Log Out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
