import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Copy,
  Disc3,
  ExternalLink,
  Heart,
  Lock,
  Music2,
  Pencil,
  Send,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { SONG_PRESETS } from '../data/productData';
import {
  fetchTapPortal,
  claimOrUpdateTapPortal,
  addPortalVibe,
} from '../lib/loomxApi';
import {
  AfterglowAsterisk,
  SoundWaveBars,
  VinylDisc,
} from './RetroIllustrations';

function getSpotifyEmbedUrl(url) {
  if (!url) return '';
  try {
    const match = url.match(/open\.spotify\.com\/(track|playlist|album|episode)\/([a-zA-Z0-9]+)/);
    if (match) {
      return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`;
    }
  } catch {
    // Ignore parse errors
  }
  return '';
}

export default function TapPortal({ tapCode, onGoToStore }) {
  const [portal, setPortal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [isDemoFallback, setIsDemoFallback] = useState(false);

  // Guestbook form
  const [vibeSender, setVibeSender] = useState('');
  const [vibeMsg, setVibeMsg] = useState('');
  const [vibeSending, setVibeSending] = useState(false);

  // Owner Edit / Activation modal
  const [showEditor, setShowEditor] = useState(false);
  const [pin, setPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [editForm, setEditForm] = useState({
    ownerName: '',
    songTitle: '',
    artist: '',
    spotifyUrl: '',
    dedicationName: '',
    dedicationNote: '',
    moodLabel: 'Couple Vibe',
  });
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setNotFound(false);
      try {
        const res = await fetchTapPortal(tapCode, true);
        if (!active) return;
        if (!res) {
          setNotFound(true);
        } else {
          setPortal(res);
          setEditForm({
            ownerName: res.owner_name || '',
            songTitle: res.song_title || 'Kanimaa (Retro)',
            artist: res.artist || 'Santhosh Narayanan',
            spotifyUrl: res.spotify_url || '',
            dedicationName: res.dedication_name || '',
            dedicationNote: res.dedication_note || '',
            moodLabel: res.mood_label || 'Couple Vibe',
          });
          if (!res.is_claimed) {
            setShowEditor(true);
          }
        }
      } catch {
        if (!active) return;
        if ((tapCode || '').toUpperCase() === 'LMX-DEMO') {
          setIsDemoFallback(true);
          const demo = {
            tap_code: 'LMX-DEMO',
            owner_name: 'Karthik',
            song_title: 'Kanimaa (Retro)',
            artist: 'Santhosh Narayanan',
            spotify_url: 'https://open.spotify.com/search/Kanimaa%20Santhosh%20Narayanan',
            dedication_name: 'Priya',
            dedication_note: 'Tap my tee anytime you want to hear our song.',
            mood_label: 'Couple Vibe',
            is_claimed: true,
            tap_count: 19,
            vibes: [
              {
                id: 1,
                sender_name: 'Arjun',
                message: 'Best couple tee vibe ever!',
                created_at: new Date().toISOString(),
              },
            ],
          };
          setPortal(demo);
          setEditForm({
            ownerName: demo.owner_name,
            songTitle: demo.song_title,
            artist: demo.artist,
            spotifyUrl: demo.spotify_url,
            dedicationName: demo.dedication_name,
            dedicationNote: demo.dedication_note,
            moodLabel: demo.mood_label,
          });
        } else {
          setNotFound(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [tapCode]);

  const embedUrl = useMemo(() => getSpotifyEmbedUrl(portal?.spotify_url), [portal?.spotify_url]);
  const portalUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/t/${portal?.tap_code || tapCode}` : '';

  const handleCopyPortalLink = async () => {
    try {
      await navigator.clipboard.writeText(portalUrl);
    } catch {
      // Ignore
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleSavePortal = async (e) => {
    e.preventDefault();
    setSaveError('');
    setSaving(true);
    try {
      if (isDemoFallback) {
        if (pin !== '1234') throw new Error('Demo PIN is 1234');
        setPortal((prev) => ({
          ...prev,
          owner_name: editForm.ownerName,
          song_title: editForm.songTitle,
          artist: editForm.artist,
          spotify_url: editForm.spotifyUrl,
          dedication_name: editForm.dedicationName,
          dedication_note: editForm.dedicationNote,
          mood_label: editForm.moodLabel,
        }));
        setShowEditor(false);
        setPin('');
        return;
      }

      const updated = await claimOrUpdateTapPortal({
        tapCode: portal.tap_code,
        pin,
        newPin,
        ...editForm,
      });
      setPortal(updated);
      setShowEditor(false);
      setPin('');
      setNewPin('');
    } catch (err) {
      setSaveError(err.message || 'Could not update song portal');
    } finally {
      setSaving(false);
    }
  };

  const handleSendVibe = async (e) => {
    e.preventDefault();
    if (!vibeSender.trim() || !vibeMsg.trim()) return;
    setVibeSending(true);
    try {
      if (isDemoFallback) {
        setPortal((prev) => ({
          ...prev,
          vibes: [
            {
              id: Date.now(),
              sender_name: vibeSender.trim(),
              message: vibeMsg.trim(),
              created_at: new Date().toISOString(),
            },
            ...(prev.vibes || []),
          ],
        }));
      } else {
        const added = await addPortalVibe(portal.tap_code, vibeSender.trim(), vibeMsg.trim());
        setPortal((prev) => ({
          ...prev,
          vibes: [added, ...(prev.vibes || [])],
        }));
      }
      setVibeSender('');
      setVibeMsg('');
    } catch {
      // Ignore
    } finally {
      setVibeSending(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <VinylDisc className="w-20 h-20" />
        <p className="font-serif italic text-2xl text-[#5E33B8]">Loading your song...</p>
      </div>
    );
  }

  if (notFound || !portal) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] text-[#141218] flex flex-col items-center justify-center p-6 text-center space-y-5">
        <img src="/images/logo-dark.png" alt="Loomx" className="h-9 w-auto" />
        <div className="max-w-md rounded-3xl border border-[#141218]/10 bg-white p-7 lux-card space-y-4">
          <h1 className="font-serif text-3xl font-semibold">Tee ID Not Found</h1>
          <p className="text-sm text-[#141218]/70">
            This Loomx tap link (<span className="font-semibold">{tapCode}</span>) does not exist yet or was removed.
          </p>
          <button
            type="button"
            onClick={onGoToStore}
            className="inline-flex items-center gap-2 rounded-full bg-[#5E33B8] text-white px-6 py-3 text-sm font-semibold cursor-pointer"
          >
            <span>Visit Loomx Store</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#141218] luxury-grain pb-16">
      {/* Top Royal Violet Strip */}
      <div className="bg-[#5E33B8] text-white py-2 px-4 flex items-center justify-between text-xs max-w-full">
        <span className="font-medium truncate">LOOMX® PERSONAL SONG PORTAL</span>
        <span className="rounded-full bg-[#D2F836] text-[#141218] px-2.5 py-0.5 font-bold shrink-0">
          {portal.tap_code}
        </span>
      </div>

      {/* Header */}
      <header className="max-w-3xl mx-auto px-4 pt-5 pb-3 flex items-center justify-between gap-3">
        <button type="button" onClick={onGoToStore} className="cursor-pointer">
          <img src="/images/logo-dark.png" alt="Loomx" className="h-7 sm:h-8 w-auto object-contain" />
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyPortalLink}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#141218]/15 bg-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Copied' : 'Share Link'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowEditor(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#141218] hover:bg-[#5E33B8] text-white px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{portal.is_claimed ? 'Change Song' : 'Activate Tee'}</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-3 space-y-6">
        {/* MAIN SPOTIFY RETRO SONG CARD */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-[28px] overflow-hidden bg-gradient-to-br from-[#EFE7FA] via-[#DCC9F6] to-[#986AE8] p-5 sm:p-8 lux-card"
        >
          <div className="absolute -top-6 -right-6 opacity-35 pointer-events-none">
            <AfterglowAsterisk color="#F451A4" className="w-28 h-28" />
          </div>

          <div className="relative z-10 space-y-6">
            {/* Top Status Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-[#5E33B8]">
                <Music2 className="w-3.5 h-3.5" />
                {portal.mood_label || 'Now Playing'}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#141218] text-[#D2F836] px-3 py-1 text-xs font-bold">
                <Users className="w-3.5 h-3.5" />
                {portal.tap_count || 1} Taps
              </span>
            </div>

            {/* Song & Spinning Vinyl Hero */}
            <div className="rounded-3xl bg-white/90 backdrop-blur-md border border-white p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5 shadow-sm">
              <div className="relative shrink-0">
                <VinylDisc className="w-24 h-24 sm:w-28 sm:h-28" accent="#D2F836" />
                <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#5E33B8] text-white flex items-center justify-center shadow">
                  <Disc3 className="w-4 h-4" />
                </div>
              </div>

              <div className="flex-1 min-w-0 text-center sm:text-left space-y-2">
                <p className="text-xs font-semibold text-[#5E33B8]">
                  {portal.owner_name ? `${portal.owner_name}'s Smart Tee` : 'Loomx® Smart Tee'}
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold leading-tight text-[#141218] truncate">
                  {portal.song_title}
                </h1>
                <p className="text-sm text-[#141218]/65 truncate">{portal.artist}</p>

                <div className="pt-1 flex items-center justify-center sm:justify-start gap-4">
                  <SoundWaveBars active count={16} color="#5E33B8" />
                </div>
              </div>
            </div>

            {/* Dedication Note Card */}
            {(portal.dedication_name || portal.dedication_note) && (
              <div className="rounded-2xl bg-white/80 backdrop-blur-sm border border-white/80 p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-[#F451A4]/15 text-[#F451A4] flex items-center justify-center shrink-0">
                  <Heart className="w-4 h-4 fill-current" />
                </div>
                <div className="min-w-0">
                  {portal.dedication_name && (
                    <p className="text-xs font-bold text-[#5E33B8]">
                      Dedicated to {portal.dedication_name}
                    </p>
                  )}
                  <p className="font-serif italic text-lg sm:text-xl text-[#141218] leading-snug mt-0.5">
                    &ldquo;{portal.dedication_note || 'Play this anytime you miss me.'}&rdquo;
                  </p>
                </div>
              </div>
            )}

            {/* Embedded Spotify Player (when direct track/playlist/album URL is linked) */}
            {embedUrl && (
              <div className="rounded-2xl overflow-hidden shadow-md bg-[#141218]">
                <iframe
                  title="Spotify Song Player"
                  src={embedUrl}
                  width="100%"
                  height="152"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                  className="border-0"
                />
              </div>
            )}

            {/* Primary Play on Spotify Action */}
            <a
              href={
                portal.spotify_url ||
                `https://open.spotify.com/search/${encodeURIComponent(portal.song_title || 'Kanimaa')}`
              }
              target="_blank"
              rel="noreferrer"
              className="w-full rounded-full bg-[#141218] hover:bg-[#1DB954] text-white hover:text-[#141218] py-4 px-6 font-sans font-bold text-sm sm:text-base transition-colors flex items-center justify-center gap-2.5 shadow-lg"
            >
              <Sparkles className="w-4 h-4 text-[#D2F836]" />
              <span>Play Song on Spotify</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </motion.section>

        {/* FRIEND GUESTBOOK ("WHO TAPPED THIS TEE?") */}
        <section className="rounded-3xl border border-[#141218]/10 bg-white p-5 sm:p-7 lux-card space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#5E33B8]">
              Tap Guestbook
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold mt-0.5">
              Leave a quick note
            </h2>
            <p className="text-xs sm:text-sm text-[#141218]/65">
              Just tapped this tee? Drop your name and a message for {portal.owner_name || 'the owner'}.
            </p>
          </div>

          <form onSubmit={handleSendVibe} className="grid sm:grid-cols-12 gap-2.5">
            <input
              type="text"
              required
              maxLength={40}
              value={vibeSender}
              onChange={(e) => setVibeSender(e.target.value)}
              placeholder="Your Name"
              className="sm:col-span-4 rounded-xl border border-[#141218]/15 bg-[#FAF6F0] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#5E33B8]"
            />
            <input
              type="text"
              required
              maxLength={140}
              value={vibeMsg}
              onChange={(e) => setVibeMsg(e.target.value)}
              placeholder="Write a message..."
              className="sm:col-span-6 rounded-xl border border-[#141218]/15 bg-[#FAF6F0] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#5E33B8]"
            />
            <button
              type="submit"
              disabled={vibeSending}
              className="sm:col-span-2 rounded-xl bg-[#5E33B8] hover:bg-[#141218] text-white font-semibold text-sm py-2.5 px-4 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Post</span>
            </button>
          </form>

          <div className="space-y-2.5">
            {(portal.vibes || []).length === 0 ? (
              <p className="text-xs text-[#141218]/50 py-2">
                No notes yet — be the first to leave one!
              </p>
            ) : (
              portal.vibes.map((v) => (
                <div
                  key={v.id}
                  className="rounded-2xl border border-[#141218]/8 bg-[#FAF6F0] px-4 py-3 flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-xs text-[#5E33B8]">{v.sender_name}</p>
                    <p className="text-sm text-[#141218] mt-0.5">{v.message}</p>
                  </div>
                  <Heart className="w-3.5 h-3.5 text-[#F451A4] fill-[#F451A4] shrink-0 mt-1" />
                </div>
              ))
            )}
          </div>
        </section>

        {/* VIRAL FOOTER CTA */}
        <section className="rounded-3xl bg-[#5E33B8] text-white p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img src="/images/logo-white.png" alt="Loomx" className="h-7 w-auto shrink-0" />
            <p className="text-xs sm:text-sm text-white/85">
              Want your own Spotify Smart Tee? Order yours for ₹999 (50% COD).
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToStore}
            className="shrink-0 rounded-full bg-[#D2F836] hover:bg-white text-[#141218] font-bold text-xs sm:text-sm px-5 py-2.5 transition-colors cursor-pointer"
          >
            Get Loomx Tee →
          </button>
        </section>
      </main>

      {/* OWNER PIN-LOCKED SONG EDITOR MODAL */}
      {showEditor && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white border border-[#141218]/12 p-6 shadow-2xl max-h-[92vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-[#141218]/10 pb-3">
              <div>
                <p className="text-xs font-semibold text-[#5E33B8]">
                  {portal.is_claimed ? 'Owner PIN Required' : 'First-Time Activation'}
                </p>
                <h3 className="font-serif text-2xl font-semibold">
                  {portal.is_claimed ? 'Change Song & Message' : 'Activate Your Smart Tee'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                className="w-8 h-8 rounded-full border border-[#141218]/15 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePortal} className="space-y-3 text-sm">
              {/* Quick Trending Tamil Song Picker */}
              <div>
                <p className="text-xs font-medium text-[#141218]/70 mb-1.5">
                  Quick Pick Trending Song
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {SONG_PRESETS.filter((s) => s.id !== 'custom-link').map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        setEditForm({
                          ...editForm,
                          songTitle: s.title,
                          artist: s.artist,
                          spotifyUrl: s.spotifyUrl,
                          moodLabel: s.mood,
                        })
                      }
                      className="rounded-xl border border-[#141218]/15 bg-[#FAF6F0] hover:border-[#5E33B8] p-2 text-left cursor-pointer"
                    >
                      <p className="text-[10px] font-semibold text-[#5E33B8]">{s.mood}</p>
                      <p className="text-xs font-semibold truncate">{s.title}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#141218]/70 mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={editForm.ownerName}
                  onChange={(e) => setEditForm({ ...editForm, ownerName: e.target.value })}
                  placeholder="e.g. Karthik"
                  className="w-full rounded-xl border border-[#141218]/20 bg-[#FAF6F0] px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-[#141218]/70 mb-1">
                    Song Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.songTitle}
                    onChange={(e) => setEditForm({ ...editForm, songTitle: e.target.value })}
                    className="w-full rounded-xl border border-[#141218]/20 bg-[#FAF6F0] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#141218]/70 mb-1">
                    Artist
                  </label>
                  <input
                    type="text"
                    value={editForm.artist}
                    onChange={(e) => setEditForm({ ...editForm, artist: e.target.value })}
                    className="w-full rounded-xl border border-[#141218]/20 bg-[#FAF6F0] px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#141218]/70 mb-1">
                  Spotify Track / Playlist Link
                </label>
                <input
                  type="url"
                  value={editForm.spotifyUrl}
                  onChange={(e) => setEditForm({ ...editForm, spotifyUrl: e.target.value })}
                  placeholder="https://open.spotify.com/track/..."
                  className="w-full rounded-xl border border-[#141218]/20 bg-[#FAF6F0] px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-[#141218]/70 mb-1">
                    Favorite Person Name
                  </label>
                  <input
                    type="text"
                    value={editForm.dedicationName}
                    onChange={(e) => setEditForm({ ...editForm, dedicationName: e.target.value })}
                    placeholder="e.g. Priya"
                    className="w-full rounded-xl border border-[#141218]/20 bg-[#FAF6F0] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#141218]/70 mb-1">
                    Mood Tag
                  </label>
                  <input
                    type="text"
                    value={editForm.moodLabel}
                    onChange={(e) => setEditForm({ ...editForm, moodLabel: e.target.value })}
                    className="w-full rounded-xl border border-[#141218]/20 bg-[#FAF6F0] px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#141218]/70 mb-1">
                  Message Note
                </label>
                <input
                  type="text"
                  value={editForm.dedicationNote}
                  onChange={(e) => setEditForm({ ...editForm, dedicationNote: e.target.value })}
                  placeholder="Tap anytime you miss me."
                  className="w-full rounded-xl border border-[#141218]/20 bg-[#FAF6F0] px-3 py-2"
                />
              </div>

              <div className="rounded-2xl bg-[#EFE7FA] p-3 space-y-2.5">
                <p className="text-xs font-semibold text-[#5E33B8] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  {portal.is_claimed
                    ? 'Enter your 4-digit PIN (default: last 4 digits of order phone)'
                    : 'Create a 4-digit PIN to lock your tee'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="password"
                    required
                    minLength={4}
                    maxLength={8}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder={portal.is_claimed ? 'Current PIN *' : 'Set 4-digit PIN *'}
                    className="w-full rounded-xl border border-[#141218]/20 bg-white px-3 py-2"
                  />
                  {portal.is_claimed && (
                    <input
                      type="password"
                      minLength={4}
                      maxLength={8}
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                      placeholder="New PIN (optional)"
                      className="w-full rounded-xl border border-[#141218]/20 bg-white px-3 py-2"
                    />
                  )}
                </div>
              </div>

              {saveError && (
                <div className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {saveError}
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-full bg-[#141218] hover:bg-[#5E33B8] text-white py-3 font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Saving...' : portal.is_claimed ? 'Save Changes' : 'Activate Smart Tee'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
