"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, Compass, Lightbulb, MapPin, Sparkles, Users } from "lucide-react";
import PreviewSwipeCard from "@/components/PreviewSwipeCard";

interface Idea {
  id: string;
  title: string;
  idea: string;
  category: string;
  userId: string;
  views?: number;
  likesCount?: number;
}

interface PublicLandingProps {
  idea?: Idea;
  userCount: number | null;
  visitorCount: number | null;
}

const audiences = [
  { title: "Builders", label: "01 / MAKE", copy: "Turn the thing you cannot stop thinking about into something real.", href: "/create", icon: Lightbulb },
  { title: "Co-creators", label: "02 / CONNECT", copy: "Find people with the skills, curiosity, and energy to build alongside you.", href: "/leaderboard", icon: Users },
  { title: "Early believers", label: "03 / DISCOVER", copy: "Explore the ideas taking shape across industries and around the world.", href: "/map", icon: MapPin },
];

export default function PublicLanding({ idea, userCount, visitorCount }: PublicLandingProps) {
  return (
    <div className="inzly-home">
      <section className="inzly-hero" aria-labelledby="hero-title">
        <div className="inzly-hero-inner">
          <motion.div className="inzly-hero-copy" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .65, ease: [.2, .75, .25, 1] }}>
            <p className="inzly-kicker"><span className="inzly-live-dot" /> The home for ideas in motion</p>
            <h1 id="hero-title">Big ideas<br />start <em>somewhere.</em></h1>
            <p className="inzly-hero-subtitle">Inzly brings ambitious people and early ideas together—so the next good thing has room to grow.</p>
            <div className="inzly-hero-actions">
              <Link className="inzly-button inzly-button-dark" href="/signup">Find your people <ArrowRight size={17} /></Link>
              <Link className="inzly-text-link" href="#discover">Explore the community <ArrowDown size={15} /></Link>
            </div>
            <div className="inzly-proof-row">
              {userCount !== null && <span><strong>{userCount.toLocaleString()}</strong> people building</span>}
              {visitorCount !== null && <span><strong>{visitorCount.toLocaleString()}</strong> visits to ideas</span>}
              <span><strong>One place</strong> to begin</span>
            </div>
          </motion.div>

          <motion.div className="inzly-hero-art" initial={{ opacity: 0, scale: .96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: .85, delay: .12, ease: [.2, .75, .25, 1] }} aria-label="An idea taking shape">
            <div className="inzly-art-topline"><span>FIELD NOTES / 001</span><span>IDEAS GROW HERE</span></div>
            <div className="inzly-orbit inzly-orbit-one" />
            <div className="inzly-orbit inzly-orbit-two" />
            <div className="inzly-orb"><Sparkles size={34} strokeWidth={1.25} /></div>
            <div className="inzly-float-card inzly-float-card-top"><span className="inzly-mini-icon"><Compass size={16} /></span><span>Start with curiosity</span><span className="inzly-card-arrow">↗</span></div>
            <div className="inzly-float-card inzly-float-card-bottom"><span className="inzly-mini-icon inzly-mini-icon-lime"><Users size={16} /></span><span>Build it together</span><span className="inzly-card-arrow">↗</span></div>
            <div className="inzly-art-index">INZLY<br /><span>001—∞</span></div>
          </motion.div>
        </div>
        <Link href="#discover" className="inzly-scroll-cue"><span>SCROLL TO EXPLORE</span><ArrowDown size={14} /></Link>
      </section>

      <section className="inzly-manifesto" id="discover">
        <div className="inzly-manifesto-heading">
          <p className="inzly-kicker">A little momentum goes a long way</p>
          <h2>An idea is a<br /><em>starting line.</em></h2>
        </div>
        <p className="inzly-manifesto-copy">A spark becomes a plan. A plan finds its people. Inzly gives every early idea a place to be seen, shaped, and taken further.</p>
        <span className="inzly-manifesto-mark" aria-hidden="true">i.</span>
      </section>

      <section className="inzly-audiences" aria-labelledby="audiences-title">
        <div className="inzly-section-head">
          <div><p className="inzly-kicker">Different paths. Same starting point.</p><h2 id="audiences-title">There’s a place<br />for your kind of <em>ambition.</em></h2></div>
          <span className="inzly-side-note">01 — WHO IT’S FOR</span>
        </div>
        <div className="inzly-audience-grid">
          {audiences.map(({ title, label, copy, href, icon: Icon }, index) => (
            <motion.div key={title} className={`inzly-audience-card inzly-audience-card-${index + 1}`} whileHover={{ y: -5 }} transition={{ duration: .2 }}>
              <div className="inzly-card-head"><span>{label}</span><Icon size={20} strokeWidth={1.5} /></div>
              <div className="inzly-card-bottom"><div><h3>{title}</h3><p>{copy}</p></div><Link href={href} aria-label={`Explore ${title}`}><ArrowUpRight size={20} /></Link></div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="inzly-discovery" aria-labelledby="discovery-title">
        <div className="inzly-discovery-copy">
          <p className="inzly-kicker"><span className="inzly-live-dot" /> LIVE FROM THE COMMUNITY</p>
          <h2 id="discovery-title">See what<br />could <em>be next.</em></h2>
          <p>Take a first look at an idea someone is working on. Find the one that pulls you in, then join Inzly to explore the full story.</p>
          <Link href="/signup" className="inzly-button inzly-button-lime">Get into the feed <ArrowRight size={17} /></Link>
        </div>
        <div className="inzly-discovery-card">
          {idea ? <PreviewSwipeCard idea={idea} /> : <div className="inzly-no-idea"><Lightbulb size={26} /><p>Fresh ideas are on their way.</p></div>}
        </div>
        <span className="inzly-discovery-aside">02 / THE IDEA FEED</span>
      </section>

      <section className="inzly-final-cta">
        <div className="inzly-cta-art" aria-hidden="true"><span>i</span><i /><i /><i /></div>
        <p className="inzly-kicker">A good place to begin</p>
        <h2>Make something<br /><em>of that idea.</em></h2>
        <Link href="/signup" className="inzly-button inzly-button-dark">Join Inzly <ArrowRight size={17} /></Link>
        <p className="inzly-login-note">Already part of the community? <Link href="/login">Log in</Link></p>
      </section>
    </div>
  );
}
