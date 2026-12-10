import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Heart, Smartphone, Sparkles, Music2, Users } from 'lucide-react';
import { SoundWaveBars, VinylDisc } from './RetroIllustrations';

export default function TapToPlaySimulator({ selectedSong, dedicationName }) {
  const [tapped, setTapped] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  const triggerTap = () => {
    setTapped(false);
    requestAnimationFrame(() => {
      setTapped(true);
      setIsPlaying(true);
    });
  };

  const displaySong =
    selectedSong?.id === 'custom-link'
      ? 'Your Custom Spotify Song'
      : selectedSong?.title || 'Kanimaa (Retro)';
  const displayArtist = selectedSong?.artist || 'Santhosh Narayanan';
  const personLabel = dedicationName?.trim() ? dedicationName.trim() : 'Favorite Person';

  return (
    <section
      id="how-it-works"
      className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
    >
      <div className="rounded-3xl sm:rounded-[36px] border border-[#191716]/12 bg-white text-[#191716] p-5 sm:p-10 lg:p-14 overflow-hidden lux-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-5 border-b border-[#191716]/10">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#1DB954]/12 px-3.5 py-1.5">
            <span className="w-2 h-2 rounded-full bg-[#1DB954] animate-ping" />
            <span className="text-xs font-medium text-[#15803D]">
              How It Plays
            </span>
          </div>
          <span className="text-xs text-[#191716]/60">
            Works on iPhone &amp; Android • No app needed
          </span>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 min-w-0 space-y-6">
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold leading-[1.06] tracking-tight text-[#191716]">
              Tap any phone.{' '}
              <span className="italic text-[#15803D] font-normal">Your song</span>{' '}
              plays right away.
            </h2>
            <p className="text-[#191716]/70 text-sm sm:text-base leading-relaxed max-w-xl">
              Hold any iPhone or Android phone near the tee for 1 second. Your chosen Spotify song opens on screen right away so you can listen together with your favorite people.
            </p>

            <div className="grid sm:grid-cols-3 gap-3">
              {[
                { title: '1. Pick a Song', desc: 'Choose a Tamil hit or paste any Spotify link.' },
                { title: '2. Tap a Phone', desc: 'Hold any phone near the tee for 1 second.' },
                { title: '3. Play Together', desc: 'Opens live on Spotify with zero apps.' },
              ].map((step) => (
                <div
                  key={step.title}
                  className="rounded-2xl border border-[#191716]/10 bg-[#FAF6EE] p-4"
                >
                  <h3 className="font-sans font-semibold text-sm text-[#191716]">{step.title}</h3>
                  <p className="text-xs text-[#191716]/65 mt-1 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={triggerTap}
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#191716] hover:bg-[#1DB954] text-white hover:text-[#191716] font-sans font-semibold text-sm px-6 py-3.5 transition-colors cursor-pointer"
              >
                <Smartphone className="w-4 h-4" />
                {tapped ? 'Tap Again' : 'Test Phone Tap'}
              </button>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#191716]/65">
                <Users className="w-4 h-4 text-[#1DB954]" />
                Wash-safe • No battery needed
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0">
            <div className="relative rounded-3xl border border-[#191716]/10 bg-[#FAF6EE] p-4 sm:p-6 overflow-hidden">
              <div className="absolute -right-10 -top-10 opacity-15 pointer-events-none">
                <VinylDisc className="w-40 h-40" />
              </div>

              <div className="relative z-10 flex flex-col sm:flex-row items-center gap-5">
                <div
                  onClick={triggerTap}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && triggerTap()}
                  className="relative w-40 sm:w-44 shrink-0 rounded-2xl overflow-hidden border border-[#191716]/12 bg-[#EFE8DB] cursor-pointer group"
                >
                  <img
                    src="/images/tee-front.png"
                    alt="Loomx Smart Tee Fit"
                    className="w-full h-52 object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-[42%] left-[44%] flex items-center justify-center">
                    <span className="absolute w-9 h-9 rounded-full bg-[#1DB954]/35 animate-ping" />
                    <span className="relative w-4 h-4 rounded-full bg-[#1DB954] border border-white flex items-center justify-center">
                      <Sparkles className="w-2.5 h-2.5 text-white" />
                    </span>
                  </div>
                  <div className="absolute bottom-2 inset-x-2 rounded-lg bg-white/90 backdrop-blur-md px-2 py-1 text-center text-[11px] font-medium text-[#191716]">
                    Tap tee
                  </div>
                </div>

                <div className="flex-1 w-full min-w-0">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={tapped ? 'active' : 'idle'}
                      initial={{ opacity: 0, y: 12, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.3 }}
                      className="rounded-2xl border border-[#191716]/10 bg-white p-4 shadow-sm"
                    >
                      <div className="flex items-center justify-between text-xs text-[#15803D] font-medium mb-3">
                        <span className="inline-flex items-center gap-1.5">
                          <Music2 className="w-3.5 h-3.5" />
                          {tapped ? 'Playing on Spotify' : 'Ready to Tap'}
                        </span>
                        <span className="text-[#191716]/45">Spotify</span>
                      </div>

                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-11 h-11 rounded-xl bg-[#1DB954]/15 flex items-center justify-center shrink-0 border border-[#1DB954]/30">
                          <Heart className="w-4 h-4 text-[#15803D] fill-[#15803D]" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-sans font-semibold text-sm text-[#191716] truncate">
                            {displaySong}
                          </p>
                          <p className="text-xs text-[#191716]/60 truncate">{displayArtist}</p>
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#FAF6EE] border border-[#191716]/10 px-3 py-2 mb-3">
                        <p className="text-[11px] text-[#15803D] font-medium">Shared with</p>
                        <p className="font-serif italic text-base text-[#191716] truncate">
                          {personLabel}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <SoundWaveBars active={isPlaying} count={14} />
                        <button
                          type="button"
                          onClick={() => setIsPlaying((p) => !p)}
                          aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
                          className="w-8 h-8 rounded-full bg-[#1DB954] text-white flex items-center justify-center shrink-0 hover:bg-[#191716] transition cursor-pointer"
                        >
                          {isPlaying ? (
                            <Pause className="w-3.5 h-3.5 fill-current" />
                          ) : (
                            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                          )}
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              <div className="relative z-10 mt-4 pt-3 border-t border-[#191716]/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#191716]/55">
                <span>No charging required</span>
                <span className="text-[#15803D] font-medium">Works anytime</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
