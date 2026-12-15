import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  Globe,
  Instagram,
  Link2,
  Play,
  Share2,
  Smartphone,
  Sparkles,
  UserCheck,
  Wifi,
} from 'lucide-react';

const DEMO_CARDS = {
  insta: {
    id: 'insta',
    label: 'Instagram ID',
    badge: 'Auto-Opens Instagram',
    title: '@arjun.persona',
    subtitle: 'Creator • Chennai',
    url: 'instagram.com/arjun.persona',
    cta: 'Follow on Instagram',
    icon: Instagram,
    accent: 'from-[#5E33B8] to-[#F451A4]',
  },
  digital: {
    id: 'digital',
    label: 'Digital ID',
    badge: 'Digital Identity Card',
    title: 'Arjun Verma',
    subtitle: 'Product Designer • Save Contact + Socials',
    url: 'loomxshop.netlify.app/u/LMX-DEMO',
    cta: 'Save Contact + Links',
    icon: UserCheck,
    accent: 'from-[#141218] to-[#5E33B8]',
  },
  custom: {
    id: 'custom',
    label: 'Any Custom Link',
    badge: 'Direct 1-Tap Open',
    title: 'Your Personal URL',
    subtitle: 'Portfolio, WhatsApp, YouTube, or Store',
    url: 'yourwebsite.com',
    cta: 'Open Shared Link',
    icon: Globe,
    accent: 'from-[#0F766E] to-[#141218]',
  },
};

export default function TapToPlaySimulator({ shareLink = '' }) {
  const [activeDemo, setActiveDemo] = useState('insta');
  const [tapCycle, setTapCycle] = useState(1);

  const replayAnimation = (mode = activeDemo) => {
    setActiveDemo(mode);
    setTapCycle((c) => c + 1);
  };

  const card = DEMO_CARDS[activeDemo] || DEMO_CARDS.insta;
  const CardIcon = card.icon;
  const displayUrl = shareLink?.trim() ? shareLink.trim() : card.url;

  return (
    <section
      id="how-it-works"
      className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
    >
      <div className="rounded-3xl sm:rounded-[36px] border border-[#141218]/10 bg-white text-[#141218] p-5 sm:p-10 lg:p-12 overflow-hidden lux-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-7 pb-5 border-b border-[#141218]/10">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EFE7FA] px-3.5 py-1.5">
            <span className="w-2 h-2 rounded-full bg-[#5E33B8] animate-ping" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#5E33B8]">
              How It Works • Tap. Connect. Share.
            </span>
          </div>
          <span className="text-xs font-medium text-[#141218]/60">
            iPhone &amp; Android • Zero App Needed
          </span>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Motion Graphics Interactive Stage */}
          <div className="lg:col-span-7 min-w-0">
            <div className="relative rounded-3xl border border-[#141218]/12 bg-gradient-to-br from-[#141218] via-[#1E1730] to-[#3B2074] text-white p-5 sm:p-7 overflow-hidden shadow-xl">
              {/* Background Motion Grid Glow */}
              <motion.div
                animate={{ opacity: [0.22, 0.45, 0.22], scale: [1, 1.08, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-[#D2F836]/20 blur-3xl pointer-events-none"
              />

              <div className="relative z-10 grid sm:grid-cols-12 gap-5 items-center">
                {/* Sleeve Tap Motion Stage */}
                <div className="sm:col-span-6 relative flex flex-col items-center">
                  <div
                    onClick={() => replayAnimation(activeDemo)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && replayAnimation(activeDemo)}
                    className="relative w-full max-w-[230px] aspect-[3/3.6] rounded-2xl overflow-hidden border border-white/20 cursor-pointer group shadow-lg"
                  >
                    <img
                      src="/images/edition01/sleeve-patch.png"
                      alt="Mint Sleeve Tap Patch"
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Expanding Animated Radar Ripples right over Mint Patch */}
                    <div className="absolute top-[56%] left-[52%] -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                      {[0, 1, 2].map((ring) => (
                        <motion.span
                          key={`${tapCycle}-ring-${ring}`}
                          initial={{ scale: 0.4, opacity: 0.9 }}
                          animate={{ scale: 3.1, opacity: 0 }}
                          transition={{
                            duration: 2.1,
                            repeat: Infinity,
                            delay: ring * 0.55,
                            ease: 'easeOut',
                          }}
                          className="absolute -inset-4 rounded-full border-2 border-[#D2F836]"
                        />
                      ))}
                      <span className="relative flex h-5 w-5 items-center justify-center rounded-full bg-[#D2F836] text-[#141218] shadow-md">
                        <Wifi className="w-3 h-3 rotate-90" />
                      </span>
                    </div>

                    {/* Gliding Animated Phone Icon Approaching Sleeve */}
                    <motion.div
                      key={`phone-glide-${tapCycle}`}
                      initial={{ x: 56, y: -34, rotate: 16, opacity: 0 }}
                      animate={{
                        x: [56, 4, 4, 46],
                        y: [-34, 4, 4, -26],
                        rotate: [16, -6, -6, 12],
                        opacity: [0, 1, 1, 0],
                      }}
                      transition={{
                        duration: 3.2,
                        repeat: Infinity,
                        repeatDelay: 0.6,
                        ease: 'easeInOut',
                      }}
                      className="absolute top-[36%] left-[48%] z-20 pointer-events-none"
                    >
                      <div className="w-14 h-24 rounded-xl bg-[#141218] border-2 border-white/80 shadow-2xl p-1.5 flex flex-col justify-between">
                        <div className="w-5 h-1 rounded-full bg-white/40 mx-auto" />
                        <div className="rounded-lg bg-gradient-to-br from-[#D2F836] to-[#38BDF8] flex-1 my-1 flex items-center justify-center">
                          <Smartphone className="w-5 h-5 text-[#141218]" />
                        </div>
                        <div className="text-[7px] font-bold text-center text-[#D2F836]">TAP</div>
                      </div>
                    </motion.div>

                    <div className="absolute bottom-2 inset-x-2 rounded-xl bg-black/75 backdrop-blur-md px-2.5 py-1.5 text-center text-[11px] font-bold text-[#D2F836] border border-white/10">
                      Tap Patch to Trigger
                    </div>
                  </div>
                </div>

                {/* Live Phone Reveal Screen + Traveling Signal Bar */}
                <div className="sm:col-span-6 space-y-3">
                  {/* Animated Data Transfer Pulse Bar */}
                  <div className="flex items-center gap-2 text-[11px] font-mono text-[#D2F836]">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span className="uppercase tracking-wider">1s Instant Transfer</span>
                    <div className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden">
                      <motion.div
                        key={`beam-${tapCycle}`}
                        animate={{ x: ['-100%', '100%'] }}
                        transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
                        className="w-1/2 h-full rounded-full bg-gradient-to-r from-transparent via-[#D2F836] to-white"
                      />
                    </div>
                  </div>

                  {/* Animated Reveal Phone UI */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${activeDemo}-${tapCycle}`}
                      initial={{ opacity: 0, y: 16, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.35 }}
                      className="rounded-2xl bg-white text-[#141218] p-4 shadow-2xl space-y-3"
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#5E33B8]">
                        <span className="inline-flex items-center gap-1">
                          <Share2 className="w-3 h-3" />
                          {card.badge}
                        </span>
                        <span className="rounded-full bg-[#D2F836] text-[#141218] px-2 py-0.5 text-[10px]">
                          LIVE
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div
                          className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${card.accent} text-white flex items-center justify-center shrink-0 shadow-sm`}
                        >
                          <CardIcon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-sans font-extrabold text-sm truncate">{card.title}</p>
                          <p className="text-xs text-[#141218]/65 truncate">{card.subtitle}</p>
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#FAF6F0] border border-[#141218]/10 px-3 py-2 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E33B8] truncate">
                          <Link2 className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{displayUrl}</span>
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#141218]/60 shrink-0" />
                      </div>

                      <div className="rounded-full bg-[#141218] text-white text-center py-2 text-xs font-bold">
                        {card.cta}
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Demo Purpose Switchers */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {Object.values(DEMO_CARDS).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => replayAnimation(item.id)}
                        className={`rounded-full px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
                          activeDemo === item.id
                            ? 'bg-[#D2F836] text-[#141218]'
                            : 'bg-white/10 text-white/80 hover:bg-white/20'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Clear Copy & 3-Step Motion Guide */}
          <div className="lg:col-span-5 min-w-0 space-y-5">
            <div className="space-y-2">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#5E33B8]">
                WEAR • CONNECT • EXPRESS.
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold leading-[1.08] text-[#141218]">
                One tap turns your tee into a{' '}
                <span className="italic text-[#5E33B8] font-normal">digital identity.</span>
              </h2>
              <p className="text-[#141218]/75 text-sm sm:text-base leading-relaxed">
                No typing usernames. No awkward links. Anyone taps the mint sleeve badge with their phone and your Instagram ID, Digital Profile, or chosen link pops open immediately.
              </p>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  num: '01',
                  title: 'WEAR',
                  desc: 'Rock the clean cosmic back print & minimalist LOOMX front drop.',
                },
                {
                  num: '02',
                  title: 'CONNECT',
                  desc: 'Touch any iPhone or Android to the mint sleeve patch—zero apps needed.',
                },
                {
                  num: '03',
                  title: 'EXPRESS',
                  desc: 'Share your Instagram ID, Digital Card, or any URL—editable anytime.',
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="rounded-2xl border border-[#141218]/10 bg-[#FAF6F0] px-4 py-3 flex items-start gap-3"
                >
                  <span className="rounded-full bg-[#EFE7FA] text-[#5E33B8] px-2.5 py-0.5 text-xs font-extrabold shrink-0 mt-0.5">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="font-sans font-bold text-sm text-[#141218]">{step.title}</h3>
                    <p className="text-xs text-[#141218]/70 mt-0.5">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => replayAnimation(activeDemo)}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#141218] hover:bg-[#5E33B8] text-white font-sans font-semibold text-sm px-6 py-3.5 transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Replay Tap Animation</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
