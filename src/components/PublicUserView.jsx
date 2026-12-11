import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Download,
  ExternalLink,
  Film,
  Globe,
  Heart,
  Image as ImageIcon,
  Instagram,
  Link2,
  Mail,
  Mic,
  Music2,
  Phone,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { fetchPublicUserProfile } from '../lib/loomxApi';
import { AfterglowAsterisk, SoundWaveBars, VinylDisc } from './RetroIllustrations';

const THEME_STYLES = {
  afterglow: {
    pageBg: 'bg-[#FAF6F0] text-[#141218]',
    heroBg: 'bg-gradient-to-br from-[#EFE7FA] via-[#DCC9F6] to-[#986AE8] text-[#141218]',
    cardBg: 'bg-white border-[#141218]/10 text-[#141218]',
    subBg: 'bg-[#FAF6F0] text-[#141218]',
    accentText: 'text-[#5E33B8]',
    pillBg: 'bg-[#D2F836] text-[#141218]',
    ctaBg: 'bg-[#141218] hover:bg-[#5E33B8] text-white',
    waveColor: '#5E33B8',
    logo: '/images/logo-dark.png',
    isDark: false,
  },
  midnight: {
    pageBg: 'bg-[#0B0D0C] text-[#F5F0E6]',
    heroBg: 'bg-gradient-to-br from-[#161E19] via-[#101512] to-[#0B0D0C] text-white border border-white/10',
    cardBg: 'bg-[#131714] border-white/10 text-white',
    subBg: 'bg-white/[0.05] text-white',
    accentText: 'text-[#1ED760]',
    pillBg: 'bg-[#1ED760] text-[#0B0D0C]',
    ctaBg: 'bg-[#1ED760] hover:bg-white text-[#0B0D0C]',
    waveColor: '#1ED760',
    logo: '/images/logo-white.png',
    isDark: true,
  },
  rose: {
    pageBg: 'bg-[#FFF5F7] text-[#23121B]',
    heroBg: 'bg-gradient-to-br from-[#FFE4EC] via-[#FBCFE8] to-[#F451A4] text-[#23121B]',
    cardBg: 'bg-white border-[#F451A4]/15 text-[#23121B]',
    subBg: 'bg-[#FFF5F7] text-[#23121B]',
    accentText: 'text-[#BE185D]',
    pillBg: 'bg-white text-[#BE185D]',
    ctaBg: 'bg-[#BE185D] hover:bg-[#23121B] text-white',
    waveColor: '#F451A4',
    logo: '/images/logo-dark.png',
    isDark: false,
  },
  sand: {
    pageBg: 'bg-[#F5EFE6] text-[#191716]',
    heroBg: 'bg-gradient-to-br from-[#FAF6F0] via-[#EFE7DA] to-[#DFD3BF] text-[#191716] border border-[#191716]/10',
    cardBg: 'bg-white border-[#191716]/10 text-[#191716]',
    subBg: 'bg-[#F5EFE6] text-[#191716]',
    accentText: 'text-[#15803D]',
    pillBg: 'bg-[#191716] text-white',
    ctaBg: 'bg-[#191716] hover:bg-[#15803D] text-white',
    waveColor: '#191716',
    logo: '/images/logo-dark.png',
    isDark: false,
  },
};

function getSpotifyEmbedUrl(url) {
  if (!url) return '';
  const m = url.match(/open\.spotify\.com\/(track|playlist|album|episode)\/([a-zA-Z0-9]+)/);
  if (m) return `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator&theme=0`;
  return '';
}

function getYoutubeEmbedUrl(url) {
  if (!url) return '';
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{6,})/);
  if (m) return `https://www.youtube.com/embed/${m[1]}`;
  return '';
}

function normalizeRedirectUrl(rawUrl) {
  const val = (rawUrl || '').trim();
  if (!val) return '';
  if (/^https?:\/\//i.test(val)) return val;
  if (val.startsWith('@')) return `https://instagram.com/${val.slice(1)}`;
  return `https://${val}`;
}

function getSingleLinkTarget(profile) {
  if (!profile) return '';
  const d = profile.digital_id || {};
  const firstCustom = Array.isArray(profile.custom_links) ? profile.custom_links[0]?.url : '';
  const raw =
    profile.auto_redirect_url ||
    profile.spotify_url ||
    firstCustom ||
    d.instagram ||
    d.website ||
    '';
  return normalizeRedirectUrl(raw);
}

export default function PublicUserView({ userCode, onGoToStore, onGoToAccount }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [zoomPhoto, setZoomPhoto] = useState(null);
  const [redirectCountdown, setRedirectCountdown] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setNotFound(false);
      try {
        const res = await fetchPublicUserProfile(userCode, true);
        if (!active) return;
        if (!res) {
          setNotFound(true);
        } else {
          setProfile(res);
        }
      } catch {
        if (!active) return;
        if ((userCode || '').toUpperCase() === 'LMX-DEMO') {
          setProfile({
            unique_code: 'LMX-DEMO',
            display_name: 'Karthik Raj',
            tagline: 'Tap my tee to hear my current vibe',
            avatar_url: '',
            template_mode: 'all_in_one',
            theme_id: 'afterglow',
            auto_redirect_url: '',
            auto_redirect_label: '',
            song_title: 'Kanimaa (Retro)',
            song_artist: 'Santhosh Narayanan',
            spotify_url: 'https://open.spotify.com/search/Kanimaa%20Santhosh%20Narayanan',
            voice_note_url: '',
            voice_note_caption: '',
            video_url: '',
            video_caption: '',
            photos: [],
            digital_id: {
              role: 'Music Lover • Chennai',
              instagram: 'https://instagram.com',
              bio: 'Sharing songs, moments & vibes.',
            },
            custom_links: [
              { label: 'Instagram', url: 'https://instagram.com' },
              { label: 'Spotify Playlist', url: 'https://open.spotify.com' },
            ],
            view_count: 24,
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
  }, [userCode]);

  const singleLinkTarget = useMemo(() => getSingleLinkTarget(profile), [profile]);

  // Instant Single-Link Auto-Redirect when mode is 'single_link'
  useEffect(() => {
    if (!profile || profile.template_mode !== 'single_link') return;
    if (singleLinkTarget) {
      setRedirectCountdown(1);
      window.location.replace(singleLinkTarget);
    }
  }, [profile, singleLinkTarget]);

  const theme = THEME_STYLES[profile?.theme_id] || THEME_STYLES.afterglow;
  const spotifyEmbed = useMemo(() => getSpotifyEmbedUrl(profile?.spotify_url), [profile?.spotify_url]);
  const youtubeEmbed = useMemo(() => getYoutubeEmbedUrl(profile?.video_url), [profile?.video_url]);

  const downloadVCard = () => {
    if (!profile) return;
    const d = profile.digital_id || {};
    const vcf = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${profile.display_name || 'Loomx Member'}`,
      d.role ? `TITLE:${d.role}` : '',
      d.phone ? `TEL;TYPE=CELL:${d.phone}` : '',
      d.email ? `EMAIL:${d.email}` : '',
      d.website ? `URL:${d.website}` : '',
      `NOTE:${profile.tagline || 'Connected via Loomx'}`,
      'END:VCARD',
    ]
      .filter(Boolean)
      .join('\n');

    const blob = new Blob([vcf], { type: 'text/vcard' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(profile.display_name || 'loomx-contact').replace(/\s+/g, '-').toLowerCase()}.vcf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <VinylDisc className="w-20 h-20" />
        <p className="font-serif italic text-2xl text-[#5E33B8]">Opening Loomx profile...</p>
      </div>
    );
  }

  if (notFound || !profile) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] text-[#141218] flex flex-col items-center justify-center p-6 text-center space-y-5">
        <img src="/images/logo-dark.png" alt="Loomx" className="h-9 w-auto" />
        <div className="max-w-md rounded-3xl border border-[#141218]/10 bg-white p-7 lux-card space-y-4">
          <h1 className="font-serif text-3xl font-semibold">Profile Not Found</h1>
          <p className="text-sm text-[#141218]/70">
            This Loomx link (<span className="font-semibold">{userCode}</span>) is not active yet.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={onGoToAccount}
              className="rounded-full bg-[#5E33B8] text-white px-5 py-2.5 text-sm font-semibold cursor-pointer"
            >
              Sign In / Create Account
            </button>
            <button
              type="button"
              onClick={onGoToStore}
              className="rounded-full border border-[#141218]/20 bg-white px-5 py-2.5 text-sm font-semibold cursor-pointer"
            >
              Loomx Store
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Single Link Auto-Redirect View
  if (profile.template_mode === 'single_link' && singleLinkTarget) {
    return (
      <div className={`min-h-screen ${theme.pageBg} flex flex-col items-center justify-center p-6 text-center`}>
        <div className={`w-full max-w-md rounded-[32px] p-8 ${theme.heroBg} lux-card space-y-6`}>
          <img src={theme.logo} alt="Loomx" className="h-7 w-auto mx-auto" />
          <VinylDisc className="w-20 h-20 mx-auto" />
          <div className="space-y-2">
            <p className={`text-xs font-bold uppercase tracking-wider ${theme.accentText}`}>
              {profile.display_name || 'Loomx Member'}
            </p>
            <h1 className="font-serif text-3xl font-semibold">
              {profile.auto_redirect_label || 'Opening Shared Link...'}
            </h1>
            <p className="text-xs opacity-75">
              {redirectCountdown ? 'Opening instantly...' : 'Tap below to open'}
            </p>
          </div>
          <a
            href={singleLinkTarget}
            className={`w-full rounded-full py-4 px-6 font-sans font-bold text-sm inline-flex items-center justify-center gap-2 ${theme.ctaBg}`}
          >
            <span>Open Link Now</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    );
  }

  const mode = profile.template_mode || 'all_in_one';
  const showSong = (mode === 'song' || mode === 'all_in_one') && (profile.song_title || profile.spotify_url);
  const showVoice = (mode === 'voice_note' || mode === 'all_in_one') && profile.voice_note_url;
  const photos = Array.isArray(profile.photos) ? profile.photos : [];
  const showPhotos = (mode === 'photo_album' || mode === 'all_in_one') && photos.length > 0;
  const showVideo = (mode === 'video' || mode === 'all_in_one') && profile.video_url;
  const d = profile.digital_id || {};
  const links = Array.isArray(profile.custom_links) ? profile.custom_links : [];
  const showDigitalId =
    mode === 'digital_id' ||
    mode === 'all_in_one' ||
    (!showSong && !showVoice && !showPhotos && !showVideo);

  return (
    <div className={`min-h-screen ${theme.pageBg} pb-16`}>
      {/* Top Bar */}
      <header className="max-w-xl mx-auto px-4 pt-5 pb-3 flex items-center justify-between">
        <button type="button" onClick={onGoToStore} className="cursor-pointer">
          <img src={theme.logo} alt="Loomx" className="h-7 w-auto object-contain" />
        </button>
        <button
          type="button"
          onClick={onGoToAccount}
          className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${theme.pillBg}`}
        >
          Edit My Tee
        </button>
      </header>

      <main className="max-w-xl mx-auto px-4 space-y-5">
        {/* HERO PROFILE CARD */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className={`relative rounded-[28px] overflow-hidden p-6 sm:p-8 lux-card ${theme.heroBg}`}
        >
          <div className="absolute -top-6 -right-6 opacity-25 pointer-events-none">
            <AfterglowAsterisk color="#F451A4" className="w-28 h-28" />
          </div>

          <div className="relative z-10 flex flex-col items-center text-center space-y-3">
            <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-white/70 bg-white/30 flex items-center justify-center shadow-md">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.display_name} className="w-full h-full object-cover" />
              ) : (
                <User className="w-9 h-9 opacity-70" />
              )}
            </div>

            <div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold leading-tight">
                {profile.display_name || 'Loomx Member'}
              </h1>
              {d.role && <p className="text-xs font-semibold opacity-80 mt-0.5">{d.role}</p>}
              {profile.tagline && (
                <p className="text-sm opacity-85 mt-1.5 max-w-sm mx-auto">{profile.tagline}</p>
              )}
            </div>
          </div>
        </motion.section>

        {/* VOICE NOTE CARD */}
        {showVoice && (
          <section className={`rounded-3xl border p-5 sm:p-6 lux-card space-y-3 ${theme.cardBg}`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${theme.accentText}`}>
                <Mic className="w-4 h-4" />
                Voice Note
              </span>
              <SoundWaveBars active count={12} color={theme.waveColor} />
            </div>
            {profile.voice_note_caption && (
              <p className="font-serif italic text-xl">&ldquo;{profile.voice_note_caption}&rdquo;</p>
            )}
            <audio controls src={profile.voice_note_url} className="w-full" />
          </section>
        )}

        {/* SONG PLAYER CARD */}
        {showSong && (
          <section className={`rounded-3xl border p-5 sm:p-6 lux-card space-y-4 ${theme.cardBg}`}>
            <div className="flex items-center gap-4">
              <VinylDisc className="w-16 h-16 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className={`text-xs font-bold uppercase tracking-wider ${theme.accentText}`}>
                  Shared Song
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold truncate">
                  {profile.song_title || 'Favorite Track'}
                </h2>
                {profile.song_artist && (
                  <p className="text-xs opacity-70 truncate">{profile.song_artist}</p>
                )}
              </div>
            </div>

            {spotifyEmbed && (
              <div className="rounded-2xl overflow-hidden bg-[#141218]">
                <iframe
                  title="Spotify Player"
                  src={spotifyEmbed}
                  width="100%"
                  height="152"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                  className="border-0"
                />
              </div>
            )}

            {profile.spotify_url && (
              <a
                href={profile.spotify_url}
                target="_blank"
                rel="noreferrer"
                className={`w-full rounded-full py-3.5 px-5 font-sans font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors ${theme.ctaBg}`}
              >
                <Music2 className="w-4 h-4" />
                <span>Play on Spotify</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </section>
        )}

        {/* PHOTO ALBUM CARD */}
        {showPhotos && (
          <section className={`rounded-3xl border p-5 sm:p-6 lux-card space-y-4 ${theme.cardBg}`}>
            <h2 className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${theme.accentText}`}>
              <ImageIcon className="w-4 h-4" />
              Photo Album
            </h2>
            <div className={`grid gap-3 ${photos.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
              {photos.map((ph, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setZoomPhoto(ph)}
                  className={`rounded-2xl overflow-hidden text-left cursor-pointer group ${theme.subBg} p-2`}
                >
                  <img
                    src={ph.url}
                    alt={ph.caption || 'Memory'}
                    className="w-full h-44 object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
                  />
                  {ph.caption && <p className="text-xs font-medium mt-2 px-1">{ph.caption}</p>}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* VIDEO CARD */}
        {showVideo && (
          <section className={`rounded-3xl border p-5 sm:p-6 lux-card space-y-3 ${theme.cardBg}`}>
            <h2 className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${theme.accentText}`}>
              <Film className="w-4 h-4" />
              Video Memory
            </h2>
            {youtubeEmbed ? (
              <div className="aspect-video rounded-2xl overflow-hidden bg-black">
                <iframe
                  title="Video Player"
                  src={youtubeEmbed}
                  className="w-full h-full border-0"
                  allowFullScreen
                />
              </div>
            ) : (
              <video
                controls
                playsInline
                src={profile.video_url}
                className="w-full rounded-2xl max-h-96 bg-black"
              />
            )}
            {profile.video_caption && (
              <p className="text-sm opacity-80">{profile.video_caption}</p>
            )}
          </section>
        )}

        {/* DIGITAL ID & SOCIAL LINKS */}
        {showDigitalId && (
          <section className={`rounded-3xl border p-5 sm:p-6 lux-card space-y-4 ${theme.cardBg}`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold uppercase tracking-wider ${theme.accentText}`}>
                Digital ID &amp; Links
              </span>
              {(d.phone || d.email) && (
                <button
                  type="button"
                  onClick={downloadVCard}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${theme.pillBg}`}
                >
                  <Download className="w-3.5 h-3.5" />
                  Save Contact
                </button>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              {d.phone && (
                <a
                  href={`tel:${d.phone}`}
                  className={`rounded-2xl px-4 py-3 flex items-center gap-3 text-sm font-medium ${theme.subBg}`}
                >
                  <Phone className={`w-4 h-4 ${theme.accentText}`} />
                  <span className="truncate">{d.phone}</span>
                </a>
              )}
              {d.email && (
                <a
                  href={`mailto:${d.email}`}
                  className={`rounded-2xl px-4 py-3 flex items-center gap-3 text-sm font-medium ${theme.subBg}`}
                >
                  <Mail className={`w-4 h-4 ${theme.accentText}`} />
                  <span className="truncate">{d.email}</span>
                </a>
              )}
              {d.instagram && (
                <a
                  href={d.instagram.startsWith('http') ? d.instagram : `https://instagram.com/${d.instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`rounded-2xl px-4 py-3 flex items-center gap-3 text-sm font-medium ${theme.subBg}`}
                >
                  <Instagram className={`w-4 h-4 ${theme.accentText}`} />
                  <span className="truncate">Instagram</span>
                </a>
              )}
              {d.whatsapp && (
                <a
                  href={`https://wa.me/91${d.whatsapp.replace(/\D/g, '').slice(-10)}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`rounded-2xl px-4 py-3 flex items-center gap-3 text-sm font-medium ${theme.subBg}`}
                >
                  <Heart className={`w-4 h-4 ${theme.accentText}`} />
                  <span className="truncate">WhatsApp</span>
                </a>
              )}
              {d.website && (
                <a
                  href={d.website}
                  target="_blank"
                  rel="noreferrer"
                  className={`rounded-2xl px-4 py-3 flex items-center gap-3 text-sm font-medium sm:col-span-2 ${theme.subBg}`}
                >
                  <Globe className={`w-4 h-4 ${theme.accentText}`} />
                  <span className="truncate">{d.website}</span>
                </a>
              )}
            </div>

            {links.length > 0 && (
              <div className="space-y-2 pt-1">
                {links.map((lnk, i) => (
                  <a
                    key={i}
                    href={lnk.url}
                    target="_blank"
                    rel="noreferrer"
                    className={`w-full rounded-2xl px-4 py-3.5 flex items-center justify-between text-sm font-semibold transition-transform hover:-translate-y-0.5 ${theme.subBg}`}
                  >
                    <span className="inline-flex items-center gap-2.5 truncate">
                      <Link2 className={`w-4 h-4 shrink-0 ${theme.accentText}`} />
                      <span className="truncate">{lnk.label || lnk.url}</span>
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0 opacity-60" />
                  </a>
                ))}
              </div>
            )}
          </section>
        )}

        {/* FOOTER CTA */}
        <section className={`rounded-3xl border p-5 flex items-center justify-between gap-3 ${theme.cardBg}`}>
          <div className="flex items-center gap-2.5 text-xs opacity-75">
            <Sparkles className={`w-4 h-4 shrink-0 ${theme.accentText}`} />
            <span>Powered by Loomx® Smartwear</span>
          </div>
          <button
            type="button"
            onClick={onGoToStore}
            className={`rounded-full px-4 py-2 text-xs font-bold cursor-pointer ${theme.ctaBg}`}
          >
            Get Your Tee →
          </button>
        </section>
      </main>

      {/* PHOTO ZOOM LIGHTBOX */}
      {zoomPhoto && (
        <div
          onClick={() => setZoomPhoto(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="relative max-w-lg w-full space-y-3" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setZoomPhoto(null)}
              className="ml-auto w-9 h-9 rounded-full bg-white text-black flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img src={zoomPhoto.url} alt="" className="w-full max-h-[75vh] object-contain rounded-2xl" />
            {zoomPhoto.caption && (
              <p className="text-center text-sm text-white">{zoomPhoto.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
