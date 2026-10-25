"use client";

import { useEffect, useState, useRef } from "react";
import { collection, query, orderBy, getDocs, limit } from "firebase/firestore";
import { db } from "@/lib/firebase";
import SwipeCard from "@/components/SwipeCard";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import PublicLanding from "@/components/PublicLanding";
import AppLoading from "@/components/AppLoading";
interface Idea {
  id: string;
  title: string;
  idea: string;
  category: string;
  userId: string;
  views?: number;
  likesCount?: number;
  githubUrl?: string;
  authorUsername?: string;
  authorTrustScore?: number;
  visibility?: "public" | "restricted" | "investor";
}

export default function Home() {
  const { user, userMode } = useAuth();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [userCount, setUserCount] = useState<number | null>(null);
  const [visitorCount, setVisitorCount] = useState<number | null>(null);
  const [viewedIds, setViewedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    let active = true;
    const fetchIdeas = async () => {
      try {
        const { where } = await import("firebase/firestore");
        const interactedIdeaIds = new Set<string>();
        
        const finalUserMode = userMode || "explorer";
        
        if (user?.uid) {
            try {
                const savedQ = query(collection(db, "savedIdeas"), where("userId", "==", user.uid));
                const likedQ = query(collection(db, "likes"), where("userId", "==", user.uid));
                const [savedSnap, likedSnap] = await Promise.all([getDocs(savedQ), getDocs(likedQ)]);
                savedSnap.forEach(d => interactedIdeaIds.add(d.data().ideaId));
                likedSnap.forEach(d => interactedIdeaIds.add(d.data().ideaId));
            } catch (e) { console.error(e); }
        }

        // 1. Visibility determination
        const filters = ["public"];
        if (finalUserMode === 'catalyst') filters.push("investor");
        
        const q = query(
          collection(db, "ideas"), 
          where("visibility", "in", filters),
          orderBy("createdAt", "desc"), 
          limit(100)
        );
        const snapshot = await getDocs(q);
        type FeedIdea = Idea & {
          authorUsername?: string;
          authorTrustScore?: number;
          visibility?: "public" | "restricted" | "investor";
        };

        const rawIdeas: FeedIdea[] = [];
        snapshot.forEach((doc) => {
            if (!interactedIdeaIds.has(doc.id)) {
                const data = doc.data() as Partial<FeedIdea>;
                rawIdeas.push({ id: doc.id, ...data } as FeedIdea);
            }
        });

        const { doc, getDoc } = await import("firebase/firestore");
        const authorCache = new Map<string, Promise<{ username: string; trustScore: number }>>();
        const finalIdeas = await Promise.all(rawIdeas.slice(0, 20).map(async (idea) => {
            if (!authorCache.has(idea.userId)) {
                authorCache.set(idea.userId, getDoc(doc(db, "users", idea.userId))
                    .then((authorSnap) => {
                        const authorData = authorSnap.exists() ? authorSnap.data() : null;
                        return {
                            username: authorData?.username || "unknown",
                            trustScore: authorData?.trustScore || 100,
                        };
                    })
                    .catch(() => ({ username: "unknown", trustScore: 100 })));
            }
            const author = await authorCache.get(idea.userId)!;
            return { ...idea, authorUsername: author.username, authorTrustScore: author.trustScore };
        }));
        
        if (active) setIdeas(finalIdeas as Idea[]);
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchIdeas();
    return () => { active = false; };
  }, [user?.uid, userMode]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { getCountFromServer, doc, getDoc, updateDoc, increment, setDoc } = await import("firebase/firestore");
        const userCountSnap = await getCountFromServer(collection(db, "users"));
        setUserCount(userCountSnap.data().count);
        const statsRef = doc(db, "siteStats", "globals");
        const statsSnap = await getDoc(statsRef);
        if (statsSnap.exists()) {
          setVisitorCount(statsSnap.data().totalVisitors);
          const sessionKey = "inzly_session_visited";
          if (!sessionStorage.getItem(sessionKey)) {
            await updateDoc(statsRef, { totalVisitors: increment(1) });
            setVisitorCount(prev => (prev || 0) + 1);
            sessionStorage.setItem(sessionKey, "true");
          }
        }
      } catch (err) { 
        // Silence permission errors for site stats
        console.warn("Analytics: Local scan only.");
      }
    };
    fetchStats();
  }, []);

  const incrementingIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (ideas.length > 0 && !loading) {
      const topIdea = ideas[0];
      if (!viewedIds.has(topIdea.id) && !incrementingIds.current.has(topIdea.id)) {
        incrementingIds.current.add(topIdea.id);
        const incrementView = async () => {
          try {
            const { doc, updateDoc, increment } = await import("firebase/firestore");
            const ideaRef = doc(db, "ideas", topIdea.id);
            await updateDoc(ideaRef, { views: increment(1) });
            setViewedIds(prev => new Set(prev).add(topIdea.id));
            setIdeas(prev => prev.map((item, idx) => idx === 0 ? { ...item, views: (item.views || 0) + 1 } : item));
          } catch (err) { incrementingIds.current.delete(topIdea.id); }
        };
        incrementView();
      }
    }
  }, [loading, ideas[0]?.id, viewedIds]);

  const handleSwipe = async (dir: "left" | "right", idea: Idea) => {
    if (dir === "right" && user) {
      try {
        const { collection, getDocs, query, where, addDoc, serverTimestamp } = await import("firebase/firestore");
        const savedQ = query(collection(db, "savedIdeas"), where("userId", "==", user.uid), where("ideaId", "==", idea.id));
        const savedSnap = await getDocs(savedQ);
        if (savedSnap.empty) {
          await addDoc(collection(db, "savedIdeas"), { userId: user.uid, ideaId: idea.id, createdAt: serverTimestamp() });
        }
      } catch (err) { console.error(err); }
    }
    setTimeout(() => setIdeas((prev) => prev.slice(1)), 300);
  };

  if (loading) {
    return <AppLoading label="Loading ideas" />;
  }

  if (!user && !loading) {
    return <PublicLanding idea={ideas[0]} userCount={userCount} visitorCount={visitorCount} />;
  }

  return (
    <div className="inzly-feed flex-1 flex flex-col bg-[#0B0B0F] relative w-full overflow-hidden">
      {/* ─── Living Animated Background ─── */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[15%] left-[10%] w-[45vh] h-[45vh] bg-indigo-600/10 rounded-full mix-blend-screen blur-[80px] animate-blob animate-pulse-glow"></div>
        <div className="absolute top-[10%] right-[15%] w-[40vh] h-[40vh] bg-blue-500/8 rounded-full mix-blend-screen blur-[70px] animate-blob-slow animation-delay-2000 animate-pulse-glow"></div>
        <div className="absolute bottom-[15%] left-[25%] w-[50vh] h-[50vh] bg-purple-600/8 rounded-full mix-blend-screen blur-[90px] animate-blob-fast animation-delay-4000 animate-pulse-glow"></div>

        {/* Aurora sweep band */}
        <div className="absolute top-1/3 left-0 w-[200%] h-[30vh] bg-gradient-to-r from-transparent via-indigo-500/[0.03] to-transparent animate-aurora"></div>

        {/* Floating micro-particles (Reduced Count for Performance) */}
        <div className="absolute left-[15%] w-1 h-1 bg-indigo-400/30 rounded-full animate-float-particle" style={{ '--float-duration': '18s', '--float-delay': '0s' } as React.CSSProperties}></div>
        <div className="absolute left-[35%] w-1.5 h-1.5 bg-purple-400/25 rounded-full animate-float-particle" style={{ '--float-duration': '22s', '--float-delay': '3s' } as React.CSSProperties}></div>
        <div className="absolute left-[65%] w-1 h-1 bg-blue-400/25 rounded-full animate-float-particle" style={{ '--float-duration': '19s', '--float-delay': '7s' } as React.CSSProperties}></div>
        <div className="absolute left-[85%] w-0.5 h-0.5 bg-indigo-300/30 rounded-full animate-float-particle" style={{ '--float-duration': '20s', '--float-delay': '11s' } as React.CSSProperties}></div>

        {/* Living Ecosystem Tags (Environmental Density) */}
        <div className="absolute inset-0 opacity-40 pointer-events-none overflow-hidden">
          <div className="absolute top-[20%] left-[5%] text-[10px] font-black text-indigo-400/20 uppercase tracking-[0.4em] animate-float-slow transition-opacity hover:opacity-100">AI / ML</div>
          <div className="absolute top-[45%] left-[2%] text-[10px] font-black text-purple-400/20 uppercase tracking-[0.4em] animate-float-medium group-hover:opacity-100">SAAS</div>
          <div className="absolute top-[75%] left-[8%] text-[10px] font-black text-blue-400/20 uppercase tracking-[0.4em] animate-float-slow">FINTECH</div>
          <div className="absolute top-[25%] right-[5%] text-[10px] font-black text-indigo-400/20 uppercase tracking-[0.4em] animate-float-medium">ACTIVE NOW</div>
          <div className="absolute top-[55%] right-[2%] text-[10px] font-black text-purple-400/20 uppercase tracking-[0.4em] animate-float-slow">INNOVATING</div>
          <div className="absolute top-[80%] right-[8%] text-[10px] font-black text-blue-400/20 uppercase tracking-[0.4em] animate-float-medium">HEALTHTECH</div>
          
          {/* Faint Grid lines (Environmental Density) */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:100px_100px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]"></div>
        </div>

        {/* ─── Extreme Edge Environmental Elements (Minimal) ─── */}
        <div className="fixed inset-0 pointer-events-none z-[60] overflow-hidden hidden md:block">
          {/* Vertical Edge Left */}
          <div className="absolute left-6 top-1/2 -translate-y-1/2 flex flex-col items-center gap-6 opacity-40 group">
            <div className="w-px h-32 bg-gradient-to-b from-transparent via-indigo-500/40 to-transparent"></div>
            <span className="[writing-mode:vertical-rl] text-[9px] font-black tracking-[0.6em] text-white animate-pulse-glow uppercase">Innovation // Source</span>
            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></div>
          </div>
          
          {/* Vertical Edge Right */}
          <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col items-center gap-6 opacity-40 group">
            <div className="w-2 h-2 rounded-full bg-purple-500 animate-ping"></div>
            <span className="[writing-mode:vertical-rl] rotate-180 text-[9px] font-black tracking-[0.6em] text-white animate-pulse-glow uppercase">Live Activity // Active</span>
            <div className="w-px h-32 bg-gradient-to-b from-transparent via-purple-500/40 to-transparent"></div>
          </div>
        </div>

        {/* ─── Global Structural Lines (Edge Definition) ─── */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="absolute left-[calc(50%-700px)] top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-white/[0.03] to-transparent hidden xl:block"></div>
          <div className="absolute right-[calc(50%-700px)] top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-white/[0.03] to-transparent hidden xl:block"></div>
          
          {/* Mobile structural lines */}
          <div className="absolute left-4 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-white/[0.02] to-transparent block xl:hidden"></div>
          <div className="absolute right-4 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-white/[0.02] to-transparent block xl:hidden"></div>
        </div>
      </div>

      {/* Hero Feed Section with 3-Column Layout on Desktop */}
      <div className="inzly-feed-stage w-full relative flex-1 flex flex-col items-center justify-start z-10 pt-8 sm:pt-12 pb-16">
        
        <div className="inzly-feed-grid grid grid-cols-1 md:grid-cols-[1fr_420px_1fr] gap-8 w-full max-w-none 2xl:px-16 mx-auto px-4 lg:px-8">
          
          {/* Left Sidebar: Platform Pulse (Tablet & Desktop) */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="inzly-feed-side hidden md:flex flex-col space-y-8 pt-24"
          >
            {/* ─── Personalized Relevance: Innovator Pulse ─── */}
            <div className="bg-indigo-500/[0.03] border border-indigo-500/10 rounded-[32px] p-6 lg:p-8 space-y-4 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <h4 className="text-indigo-300 font-extrabold uppercase tracking-[0.2em] text-[10px]">Your Pulse</h4>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <span className="text-2xl font-black text-white">{viewedIds.size}</span>
                  <span className="text-zinc-500 text-[8px] font-bold uppercase tracking-wider">Ideas Explored</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-black text-white">{Math.min(100, viewedIds.size * 5 + 10)}%</span>
                  <span className="text-zinc-500 text-[8px] font-bold uppercase tracking-wider">Innovation Score</span>
                </div>
              </div>
              <div className="text-[10px] text-zinc-500 font-medium leading-tight pt-2 border-t border-white/[0.04]">
                Your score reflects your discovery path and contribution potential within the ecosystem.
              </div>
            </div>

            <div className="bg-white/[0.03] border border-white/[0.06] rounded-[32px] p-6 lg:p-8 space-y-6 backdrop-blur-md sticky top-24">
              <h4 className="text-white font-black uppercase tracking-[0.2em] text-[10px] opacity-60">Platform Pulse</h4>
              <div className="space-y-4">
                <div className="flex flex-col">
                  <span className="text-2xl lg:text-3xl font-black text-white">100+</span>
                  <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Active Ideas</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl lg:text-3xl font-black text-indigo-400">1.5k+</span>
                  <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Innovators</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl lg:text-3xl font-black text-purple-400">10+</span>
                  <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Global Sectors</span>
                </div>
              </div>
              <div className="pt-4 border-t border-white/[0.06]">
                <p className="text-zinc-400 text-xs leading-relaxed hidden lg:block">
                  Join a global classroom of real-world founders and tech contributors.
                </p>
                <p className="text-zinc-400 text-[10px] leading-relaxed lg:hidden">
                  Real-world founders and tech contributors.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Center Column: The Main Feed */}
          <div className="inzly-feed-center flex flex-col items-center">
            <div className="inzly-feed-heading w-full text-center space-y-2 mb-8 relative">
              <div className="hidden md:block absolute -left-12 top-10 pointer-events-none">
                <div className="flex items-center gap-2 bg-white/[0.02] border border-white/[0.05] rounded-full py-1 px-3">
                  <span className="w-1 h-1 rounded-full bg-green-500 animate-pulse"></span>
                  <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest">Live Flow</span>
                </div>
              </div>
              <div className="hidden md:block absolute -right-12 top-4 pointer-events-none">
                <div className="flex items-center gap-2 bg-white/[0.02] border border-white/[0.05] rounded-full py-1 px-3">
                  <span className="w-1 h-1 rounded-full bg-indigo-500 animate-pulse"></span>
                  <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest">Global Seed</span>
                </div>
              </div>

              <div className="inline-flex items-center px-3 py-1 rounded-full border border-white/5 bg-white/[0.02] text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mr-2" /> Welcome back
              </div>
              <h2 className="text-3xl font-light text-white tracking-tight capitalize">Welcome, {userMode || 'Member'}</h2>
              <p className="text-zinc-500 text-sm font-medium flex items-center justify-center gap-4">
                <span>Swipe right to like, left to skip</span>
                {visitorCount !== null && (
                  <span className="flex items-center text-indigo-400/80 bg-indigo-500/5 px-2 py-0.5 rounded-md border border-indigo-500/10 text-[10px] font-bold uppercase tracking-wider">
                    <span className="w-1 h-1 rounded-full bg-indigo-400 mr-1.5 animate-pulse" />
                    {visitorCount.toLocaleString()} Total Visitors
                  </span>
                )}
              </p>
            </div>

            <div className="inzly-feed-deck w-full max-w-[420px] relative flex items-center justify-center">
              {ideas.length === 0 ? (
                <div className="text-center space-y-6 bg-[#121218] border border-white/[0.04] rounded-[32px] p-10 shadow-xl w-full">
                  <div className="w-24 h-24 bg-gradient-to-tr from-indigo-500/10 to-purple-500/10 rounded-full flex items-center justify-center mx-auto mb-2 border border-white/[0.05]">
                    <span className="text-4xl">🚀</span>
                  </div>
                  <div>
                    <h2 className="text-2xl font-extrabold text-white mb-2">You&apos;re all caught up</h2>
                    <p className="text-zinc-400 text-sm">We&apos;re out of fresh ideas for now. Check back later or add your own!</p>
                  </div>
                  <Button
                    onClick={() => window.location.reload()}
                    className="bg-white text-black hover:bg-zinc-200 rounded-full px-8 h-12 font-bold w-full transition-transform hover:scale-105"
                  >
                    Refresh Feed
                  </Button>
                </div>
              ) : (
                <div className="relative w-full h-[580px] sm:h-[640px] max-h-[75vh]">
                  {[...ideas].reverse().map((idea, index) => {
                    const realIndex = ideas.length - 1 - index;
                    return (
                    <SwipeCard
                        key={idea.id}
                        idea={idea}
                        active={realIndex === 0}
                        zIndex={ideas.length - realIndex}
                        onSwipe={(dir) => handleSwipe(dir, idea)}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar: Corporate & Investor Lens (Tablet & Desktop) */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="inzly-feed-side hidden md:flex flex-col space-y-8 pt-24"
          >
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-[32px] p-6 lg:p-8 space-y-6 backdrop-blur-md sticky top-24">
              <h4 className="text-white font-black uppercase tracking-[0.2em] text-[10px] opacity-60">Ecosystem Lens</h4>
              <div className="space-y-5">
                <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase text-indigo-400 block tracking-widest">Investor Insights</span>
                    <p className="text-white text-[11px] font-bold leading-relaxed">
                        Collectors track emerging seeds and sector momentum to discover high-potential innovators.
                    </p>
                </div>
                <div className="space-y-2 border-t border-white/[0.04] pt-4">
                  <span className="text-[10px] font-black uppercase text-purple-400 block tracking-widest">Hackathon Path</span>
                  <p className="text-zinc-400 text-[10px] leading-relaxed">
                      Ideathon seekers and hackers use the feed to validate problem statements and find original startup hooks.
                  </p>
                </div>
                <div className="pt-2 border-t border-white/[0.04] flex flex-wrap gap-2">
                  <span className="px-2 py-1 rounded-full bg-white/[0.05] text-[7px] font-bold text-zinc-500 uppercase tracking-widest border border-white/[0.05]">#IDEATHON</span>
                  <span className="px-2 py-1 rounded-full bg-white/[0.05] text-[7px] font-bold text-zinc-500 uppercase tracking-widest border border-white/[0.05]">#HACKATHON</span>
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </div>

    </div>
  );
}
