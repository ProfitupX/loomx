import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Film,
  Heart,
  IdCard,
  Image as ImageIcon,
  Layers,
  Link2,
  Lock,
  LogOut,
  Mic,
  Music,
  Palette,
  Plus,
  Save,
  Square,
  Trash2,
  UploadCloud,
  UserPlus,
  Zap,
} from 'lucide-react';
import { SONG_PRESETS } from '../data/productData';
import {
  userRegister,
  userLogin,
  userLogout,
  userGetMyProfile,
  userUpdateMyProfile,
  uploadUserMedia,
} from '../lib/loomxApi';
import { AfterglowAsterisk } from './RetroIllustrations';

const USER_TOKEN_KEY = 'loomx_user_session_token';

const TEMPLATE_MODES = [
  {
    id: 'single_link',
    label: 'Single Link Auto-Open',
    desc: 'Opens your Instagram, Spotify, or link automatically',
    icon: Zap,
  },
  {
    id: 'song',
    label: 'Song Player',
    desc: 'Spotify track card & play button',
    icon: Music,
  },
  {
    id: 'voice_note',
    label: 'Voice Note',
    desc: 'Your recorded voice message',
    icon: Mic,
  },
  {
    id: 'photo_album',
    label: 'Photo / Album',
    desc: 'Photo gallery with captions',
    icon: ImageIcon,
  },
  {
    id: 'video',
    label: 'Video Player',
    desc: 'Video clip or reel showcase',
    icon: Film,
  },
  {
    id: 'digital_id',
    label: 'Digital ID & Links',
    desc: 'Name card, socials & Save Contact',
    icon: IdCard,
  },
  {
    id: 'all_in_one',
    label: 'All-in-One Hub',
    desc: 'Show everything you added together',
    icon: Layers,
  },
];

const THEMES = [
  {
    id: 'afterglow',
    name: 'Afterglow Violet',
    preview: 'from-[#EFE7FA] via-[#DCC9F6] to-[#5E33B8]',
    dot: 'bg-[#5E33B8]',
  },
  {
    id: 'midnight',
    name: 'Midnight Vinyl',
    preview: 'from-[#1B221D] via-[#0F1310] to-[#1DB954]',
    dot: 'bg-[#1DB954]',
  },
  {
    id: 'rose',
    name: 'Rose Retro',
    preview: 'from-[#FFF1F5] via-[#FBCFE8] to-[#F451A4]',
    dot: 'bg-[#F451A4]',
  },
  {
    id: 'sand',
    name: 'Sand Minimal',
    preview: 'from-[#FAF6F0] via-[#EFE8DB] to-[#191716]',
    dot: 'bg-[#191716]',
  },
];

function fileToDataUrl(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

export default function UserDashboard({ onBackToStore, onOpenPublicView }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(USER_TOKEN_KEY) || '');
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authMobile, setAuthMobile] = useState('');
  const [authPin, setAuthPin] = useState('');
  const [authName, setAuthName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState('');
  const [newPin, setNewPin] = useState('');
  const [toast, setToast] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Voice Note Recorder
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  useEffect(() => {
    if (!token) return;
    let active = true;
    const load = async () => {
      setLoadingProfile(true);
      try {
        const res = await userGetMyProfile(token);
        if (active) setProfile(res);
      } catch {
        sessionStorage.removeItem(USER_TOKEN_KEY);
        if (active) {
          setToken('');
          setAuthError('Session expired. Please sign in again.');
        }
      } finally {
        if (active) setLoadingProfile(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [token]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res =
        authMode === 'register'
          ? await userRegister(authMobile, authPin, authName)
          : await userLogin(authMobile, authPin);
      sessionStorage.setItem(USER_TOKEN_KEY, res.token);
      setToken(res.token);
      setProfile(res.profile);
      setAuthPin('');
    } catch (err) {
      setAuthError(err.message || 'Authentication failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await userLogout(token);
    sessionStorage.removeItem(USER_TOKEN_KEY);
    setToken('');
    setProfile(null);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      let cleanRedirect = (profile.auto_redirect_url || '').trim();
      if (cleanRedirect) {
        if (cleanRedirect.startsWith('@')) {
          cleanRedirect = `https://instagram.com/${cleanRedirect.slice(1)}`;
        } else if (!/^https?:\/\//i.test(cleanRedirect)) {
          cleanRedirect = `https://${cleanRedirect}`;
        }
      }
      const payload = { ...profile, auto_redirect_url: cleanRedirect };
      const updated = await userUpdateMyProfile(token, payload, newPin);
      setProfile(updated);
      setNewPin('');
      notify('Your page is updated & live!');
    } catch (err) {
      notify(`Error: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleMediaUpload = async (file, folder, onSuccess) => {
    if (!file) return;
    setUploadingField(folder);
    try {
      const fallback = file.size <= 1.5 * 1024 * 1024 ? await fileToDataUrl(file) : '';
      const url = await uploadUserMedia(file, folder, fallback);
      if (url) {
        onSuccess(url);
        notify('Uploaded! Click "Save Changes" to publish.');
      } else {
        notify('Upload failed. Ensure Supabase user-media bucket is created.');
      }
    } finally {
      setUploadingField('');
    }
  };

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const file = new File([blob], `voice-${Date.now()}.webm`, { type: 'audio/webm' });
        await handleMediaUpload(file, 'voice-notes', (url) => {
          setProfile((prev) => ({ ...prev, voice_note_url: url }));
        });
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      notify('Microphone permission denied or unavailable on this browser.');
    }
  };

  const stopVoiceRecording = () => {
    recorderRef.current?.stop();
    setRecording(false);
  };

  // ==================== REGISTER / LOGIN SCREEN ====================
  if (!token) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] text-[#141218] flex flex-col justify-center items-center px-4 py-10 relative overflow-hidden">
        <div className="absolute top-10 right-10 opacity-30 pointer-events-none hidden sm:block">
          <AfterglowAsterisk color="#F451A4" className="w-24 h-24" />
        </div>

        <div className="w-full max-w-md rounded-[28px] border border-[#141218]/10 bg-gradient-to-b from-[#EFE7FA] via-white to-white p-6 sm:p-8 lux-card space-y-6 relative z-10">
          <div className="flex items-center justify-between">
            <img src="/images/logo-dark.png" alt="Loomx" className="h-8 w-auto object-contain" />
            <button
              type="button"
              onClick={onBackToStore}
              className="text-xs font-semibold text-[#5E33B8] hover:text-[#141218] inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Store
            </button>
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D2F836] px-3 py-1 text-xs font-bold text-[#141218]">
              <Lock className="w-3.5 h-3.5" />
              My Loomx Tee Account
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold">
              {authMode === 'login' ? 'Sign in to' : 'Create your'}{' '}
              <span className="italic font-normal text-[#5E33B8]">personal link.</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#141218]/70">
              {authMode === 'login'
                ? 'Ordered a Loomx tee? Use your order mobile number and the last 4 digits as your PIN.'
                : 'Register with your mobile number and a 4-digit PIN to get your own shareable link.'}
            </p>
          </div>

          {/* Toggle Login / Register */}
          <div className="grid grid-cols-2 rounded-full bg-[#FAF6F0] border border-[#141218]/10 p-1">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthError('');
              }}
              className={`rounded-full py-2 text-xs font-bold transition cursor-pointer ${
                authMode === 'login' ? 'bg-[#5E33B8] text-white' : 'text-[#141218]/65'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setAuthError('');
              }}
              className={`rounded-full py-2 text-xs font-bold transition cursor-pointer ${
                authMode === 'register' ? 'bg-[#5E33B8] text-white' : 'text-[#141218]/65'
              }`}
            >
              Register Free
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#141218]/75 mb-1.5">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="e.g. Karthik Raj"
                  className="w-full rounded-xl border border-[#141218]/20 bg-[#FAF6F0] px-4 py-3 text-sm focus:outline-none focus:border-[#5E33B8]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#141218]/75 mb-1.5">
                10-Digit Mobile Number *
              </label>
              <input
                type="tel"
                required
                inputMode="numeric"
                value={authMobile}
                onChange={(e) => setAuthMobile(e.target.value)}
                placeholder="e.g. 9876543210"
                className="w-full rounded-xl border border-[#141218]/20 bg-[#FAF6F0] px-4 py-3 text-sm focus:outline-none focus:border-[#5E33B8]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#141218]/75 mb-1.5">
                4-Digit PIN Password *
              </label>
              <input
                type="password"
                required
                inputMode="numeric"
                maxLength={4}
                pattern="\d{4}"
                value={authPin}
                onChange={(e) => setAuthPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="•••• (4 digits)"
                className="w-full rounded-xl border border-[#141218]/20 bg-[#FAF6F0] px-4 py-3 text-sm tracking-widest focus:outline-none focus:border-[#5E33B8]"
              />
            </div>

            {authError && (
              <div className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-full bg-[#141218] hover:bg-[#5E33B8] text-white py-3.5 px-5 font-sans font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {authMode === 'register' ? <UserPlus className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              <span>
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'register'
                    ? 'Create Account & Get My Link'
                    : 'Sign In to My Account'}
              </span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (loadingProfile || !profile) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center p-6">
        <p className="font-serif italic text-2xl text-[#5E33B8]">Loading your studio...</p>
      </div>
    );
  }

  const publicUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/u/${profile.unique_code}` : `/u/${profile.unique_code}`;
  const digitalId = profile.digital_id || {};
  const photos = Array.isArray(profile.photos) ? profile.photos : [];
  const customLinks = Array.isArray(profile.custom_links) ? profile.custom_links : [];

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#141218] pb-24">
      <div className="bg-[#5E33B8] text-white py-1.5 px-4 text-center text-xs font-medium">
        LOOMX® CREATOR STUDIO • YOUR PERSONAL TEE LINK: {profile.unique_code}
      </div>

      <header className="sticky top-0 z-30 bg-[#FAF6F0]/95 backdrop-blur-md border-b border-[#141218]/10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <button type="button" onClick={onBackToStore} className="cursor-pointer">
            <img src="/images/logo-dark.png" alt="Loomx" className="h-7 sm:h-8 w-auto" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenPublicView?.(profile.unique_code)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#D2F836] text-[#141218] px-3.5 py-1.5 text-xs font-bold cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Page</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141218] text-white hover:bg-[#F451A4] px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl bg-[#5E33B8] text-white px-4 py-3 text-sm font-medium shadow-xl flex items-center gap-2">
          <Check className="w-4 h-4 text-[#D2F836]" />
          <span>{toast}</span>
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        {/* TOP UNIQUE SHARE LINK BANNER */}
        <section className="rounded-3xl bg-gradient-to-br from-[#EFE7FA] via-[#DCC9F6] to-[#B794F4] p-5 sm:p-7 lux-card flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#5E33B8]">
              <span>Your Unique T-Shirt Share Link</span>
              <span className="rounded-full bg-white px-2.5 py-0.5">{profile.view_count || 0} views</span>
            </div>
            <p className="font-sans font-bold text-sm sm:text-base text-[#141218] truncate">
              {publicUrl}
            </p>
            <p className="text-xs text-[#141218]/75">
              Mobile: {profile.mobile} • Anyone who taps your tee opens this page.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard?.writeText(publicUrl);
                setCopiedUrl(true);
                setTimeout(() => setCopiedUrl(false), 2000);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-[#141218] shadow-xs cursor-pointer"
            >
              {copiedUrl ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedUrl ? 'Copied' : 'Copy Link'}</span>
            </button>
            <a
              href={`/u/${profile.unique_code}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141218] text-white px-4 py-2.5 text-xs font-bold"
            >
              <span>Open Live</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </section>

        {/* STEP 1: CHOOSE TEMPLATE MODE (WHAT TO SHOW TO STRANGERS) */}
        <section className="rounded-3xl border border-[#141218]/10 bg-white p-5 sm:p-7 lux-card space-y-4">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold">
              1. What should people see when they tap your tee?
            </h2>
            <p className="text-xs sm:text-sm text-[#141218]/65">
              Pick one focus mode (like Voice Note Only, Song Only, Insta Direct Auto-Open) or All-in-One.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {TEMPLATE_MODES.map((m) => {
              const Icon = m.icon;
              const active = profile.template_mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setProfile({ ...profile, template_mode: m.id })}
                  className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                    active
                      ? 'border-[#5E33B8] bg-[#EFE7FA] shadow-xs'
                      : 'border-[#141218]/10 bg-[#FAF6F0] hover:border-[#5E33B8]/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <Icon className={`w-5 h-5 ${active ? 'text-[#5E33B8]' : 'text-[#141218]/65'}`} />
                    {active && (
                      <span className="rounded-full bg-[#5E33B8] text-white px-2 py-0.5 text-[10px] font-bold">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="font-sans font-bold text-sm">{m.label}</p>
                  <p className="text-xs text-[#141218]/65 mt-0.5">{m.desc}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* STEP 2: VISUAL THEME PICKER */}
        <section className="rounded-3xl border border-[#141218]/10 bg-white p-5 sm:p-7 lux-card space-y-4">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#5E33B8]" />
            2. Choose Your Page Theme
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {THEMES.map((th) => {
              const active = profile.theme_id === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setProfile({ ...profile, theme_id: th.id })}
                  className={`rounded-2xl border p-3 text-left transition cursor-pointer ${
                    active ? 'border-[#5E33B8] ring-2 ring-[#5E33B8]/25' : 'border-[#141218]/12'
                  }`}
                >
                  <div className={`h-14 rounded-xl bg-gradient-to-br ${th.preview} mb-2.5`} />
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${th.dot}`} />
                    <span className="font-sans font-bold text-xs sm:text-sm">{th.name}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* STEP 3: PROFILE & CONTENT EDITORS */}
        <div className="grid lg:grid-cols-2 gap-6 items-start">
          {/* Basic Profile + Avatar */}
          <section className="rounded-3xl border border-[#141218]/10 bg-white p-5 sm:p-6 lux-card space-y-4">
            <h3 className="font-serif text-2xl font-semibold">Profile Details</h3>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full overflow-hidden bg-[#EFE7FA] border border-[#141218]/10 flex items-center justify-center shrink-0">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <Camera className="w-6 h-6 text-[#5E33B8]" />
                )}
              </div>
              <label className="rounded-full border border-[#141218]/20 bg-[#FAF6F0] hover:border-[#5E33B8] px-4 py-2 text-xs font-semibold cursor-pointer">
                {uploadingField === 'avatars' ? 'Uploading...' : 'Upload Profile Photo'}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) =>
                    handleMediaUpload(e.target.files?.[0], 'avatars', (url) =>
                      setProfile({ ...profile, avatar_url: url })
                    )
                  }
                />
              </label>
            </div>
            <div className="space-y-3 text-sm">
              <InputField
                label="Display Name"
                value={profile.display_name || ''}
                onChange={(v) => setProfile({ ...profile, display_name: v })}
              />
              <InputField
                label="Bio / Tagline"
                value={profile.tagline || ''}
                placeholder="e.g. Tap my tee to hear my vibe"
                onChange={(v) => setProfile({ ...profile, tagline: v })}
              />
            </div>
          </section>

          {/* Single Link Auto-Open */}
          <section className="rounded-3xl border border-[#141218]/10 bg-white p-5 sm:p-6 lux-card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-semibold flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#5E33B8]" />
                Single Link Auto-Open
              </h3>
              {profile.template_mode === 'single_link' && (
                <span className="rounded-full bg-[#D2F836] px-2.5 py-0.5 text-[11px] font-bold">
                  Auto-Redirect ON
                </span>
              )}
            </div>
            <p className="text-xs text-[#141218]/65">
              When &ldquo;Single Link Auto-Open&rdquo; mode is selected, anyone opening your link is redirected straight to this URL (Instagram, Spotify, YouTube, etc.).
            </p>
            <div className="space-y-3 text-sm">
              <InputField
                label="Destination URL"
                type="text"
                value={profile.auto_redirect_url || ''}
                placeholder="instagram.com/your_id or https://open.spotify.com/..."
                onChange={(v) => setProfile({ ...profile, auto_redirect_url: v })}
              />
              <InputField
                label="Link Title (shown during 1s splash)"
                value={profile.auto_redirect_label || ''}
                placeholder="e.g. Follow me on Instagram"
                onChange={(v) => setProfile({ ...profile, auto_redirect_label: v })}
              />
            </div>
          </section>

          {/* Song Editor */}
          <section className="rounded-3xl border border-[#141218]/10 bg-white p-5 sm:p-6 lux-card space-y-4">
            <h3 className="font-serif text-2xl font-semibold flex items-center gap-2">
              <Music className="w-5 h-5 text-[#5E33B8]" />
              Spotify Song
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {SONG_PRESETS.filter((s) => s.id !== 'custom-link').map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() =>
                    setProfile({
                      ...profile,
                      song_title: s.title,
                      song_artist: s.artist,
                      spotify_url: s.spotifyUrl,
                    })
                  }
                  className="rounded-xl border border-[#141218]/12 bg-[#FAF6F0] hover:border-[#5E33B8] p-2 text-left cursor-pointer"
                >
                  <p className="text-[10px] font-bold text-[#5E33B8] truncate">{s.mood}</p>
                  <p className="text-xs font-semibold truncate">{s.title}</p>
                </button>
              ))}
            </div>
            <div className="space-y-3 text-sm">
              <InputField
                label="Song Title"
                value={profile.song_title || ''}
                onChange={(v) => setProfile({ ...profile, song_title: v })}
              />
              <InputField
                label="Artist"
                value={profile.song_artist || ''}
                onChange={(v) => setProfile({ ...profile, song_artist: v })}
              />
              <InputField
                label="Spotify Track / Playlist URL"
                type="url"
                value={profile.spotify_url || ''}
                placeholder="https://open.spotify.com/track/..."
                onChange={(v) => setProfile({ ...profile, spotify_url: v })}
              />
            </div>
          </section>

          {/* Voice Note Recorder & Uploader */}
          <section className="rounded-3xl border border-[#141218]/10 bg-white p-5 sm:p-6 lux-card space-y-4">
            <h3 className="font-serif text-2xl font-semibold flex items-center gap-2">
              <Mic className="w-5 h-5 text-[#F451A4]" />
              Voice Note Message
            </h3>
            <div className="flex flex-wrap items-center gap-2.5">
              {!recording ? (
                <button
                  type="button"
                  onClick={startVoiceRecording}
                  className="inline-flex items-center gap-2 rounded-full bg-[#F451A4] text-white px-4 py-2.5 text-xs font-bold cursor-pointer"
                >
                  <Mic className="w-4 h-4" />
                  <span>Record Voice Note</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopVoiceRecording}
                  className="inline-flex items-center gap-2 rounded-full bg-[#141218] text-[#D2F836] px-4 py-2.5 text-xs font-bold animate-pulse cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Stop &amp; Save Recording</span>
                </button>
              )}

              <label className="inline-flex items-center gap-1.5 rounded-full border border-[#141218]/20 bg-[#FAF6F0] px-4 py-2.5 text-xs font-semibold cursor-pointer">
                <UploadCloud className="w-4 h-4" />
                <span>{uploadingField === 'voice-notes' ? 'Uploading...' : 'Upload Audio'}</span>
                <input
                  type="file"
                  accept="audio/*"
                  className="sr-only"
                  onChange={(e) =>
                    handleMediaUpload(e.target.files?.[0], 'voice-notes', (url) =>
                      setProfile({ ...profile, voice_note_url: url })
                    )
                  }
                />
              </label>
            </div>

            {profile.voice_note_url && (
              <div className="rounded-2xl bg-[#FAF6F0] p-3 space-y-2">
                <audio controls src={profile.voice_note_url} className="w-full h-10" />
                <button
                  type="button"
                  onClick={() => setProfile({ ...profile, voice_note_url: '' })}
                  className="text-xs text-red-600 font-medium cursor-pointer"
                >
                  Remove Voice Note
                </button>
              </div>
            )}

            <InputField
              label="Voice Note Caption"
              value={profile.voice_note_caption || ''}
              placeholder="e.g. Listen to this when you miss me!"
              onChange={(v) => setProfile({ ...profile, voice_note_caption: v })}
            />
          </section>

          {/* Photo / Album Gallery */}
          <section className="rounded-3xl border border-[#141218]/10 bg-white p-5 sm:p-6 lux-card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-semibold flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-[#5E33B8]" />
                Photo &amp; Album
              </h3>
              <label className="inline-flex items-center gap-1.5 rounded-full bg-[#5E33B8] text-white px-4 py-2 text-xs font-bold cursor-pointer">
                <Plus className="w-3.5 h-3.5" />
                <span>{uploadingField === 'photos' ? 'Uploading...' : 'Add Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) =>
                    handleMediaUpload(e.target.files?.[0], 'photos', (url) =>
                      setProfile({
                        ...profile,
                        photos: [...photos, { url, caption: '' }],
                      })
                    )
                  }
                />
              </label>
            </div>

            {photos.length === 0 ? (
              <p className="text-xs text-[#141218]/55">No photos added yet.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {photos.map((ph, idx) => (
                  <div key={idx} className="rounded-2xl border border-[#141218]/10 bg-[#FAF6F0] p-2 space-y-2">
                    <img src={ph.url} alt="" className="w-full h-28 object-cover rounded-xl" />
                    <input
                      type="text"
                      value={ph.caption || ''}
                      placeholder="Photo caption"
                      onChange={(e) => {
                        const next = [...photos];
                        next[idx] = { ...next[idx], caption: e.target.value };
                        setProfile({ ...profile, photos: next });
                      }}
                      className="w-full rounded-lg border border-[#141218]/15 bg-white px-2.5 py-1 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setProfile({ ...profile, photos: photos.filter((_, i) => i !== idx) })
                      }
                      className="text-[11px] text-red-600 font-medium cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Video Upload or URL */}
          <section className="rounded-3xl border border-[#141218]/10 bg-white p-5 sm:p-6 lux-card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-semibold flex items-center gap-2">
                <Film className="w-5 h-5 text-[#5E33B8]" />
                Video Reel / Clip
              </h3>
              <label className="inline-flex items-center gap-1.5 rounded-full border border-[#141218]/20 bg-[#FAF6F0] px-3.5 py-1.5 text-xs font-semibold cursor-pointer">
                <UploadCloud className="w-3.5 h-3.5" />
                <span>{uploadingField === 'videos' ? 'Uploading...' : 'Upload Video'}</span>
                <input
                  type="file"
                  accept="video/*"
                  className="sr-only"
                  onChange={(e) =>
                    handleMediaUpload(e.target.files?.[0], 'videos', (url) =>
                      setProfile({ ...profile, video_url: url })
                    )
                  }
                />
              </label>
            </div>
            <InputField
              label="Video URL (MP4 / YouTube / Reel)"
              type="url"
              value={profile.video_url || ''}
              placeholder="Paste YouTube link or upload MP4 above"
              onChange={(v) => setProfile({ ...profile, video_url: v })}
            />
            <InputField
              label="Video Caption"
              value={profile.video_caption || ''}
              placeholder="e.g. Our trip highlights"
              onChange={(v) => setProfile({ ...profile, video_caption: v })}
            />
          </section>

          {/* Digital ID & Custom Links */}
          <section className="lg:col-span-2 rounded-3xl border border-[#141218]/10 bg-white p-5 sm:p-7 lux-card space-y-5">
            <h3 className="font-serif text-2xl font-semibold flex items-center gap-2">
              <IdCard className="w-5 h-5 text-[#5E33B8]" />
              Digital ID, Socials &amp; Custom Links
            </h3>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
              <InputField
                label="Role / College / Title"
                value={digitalId.role || ''}
                placeholder="e.g. Designer • Chennai"
                onChange={(v) =>
                  setProfile({ ...profile, digital_id: { ...digitalId, role: v } })
                }
              />
              <InputField
                label="Phone (Public)"
                value={digitalId.phone || ''}
                placeholder="+91 ..."
                onChange={(v) =>
                  setProfile({ ...profile, digital_id: { ...digitalId, phone: v } })
                }
              />
              <InputField
                label="Email (Public)"
                type="email"
                value={digitalId.email || ''}
                onChange={(v) =>
                  setProfile({ ...profile, digital_id: { ...digitalId, email: v } })
                }
              />
              <InputField
                label="Instagram URL or @handle"
                value={digitalId.instagram || ''}
                placeholder="https://instagram.com/..."
                onChange={(v) =>
                  setProfile({ ...profile, digital_id: { ...digitalId, instagram: v } })
                }
              />
              <InputField
                label="WhatsApp Number"
                value={digitalId.whatsapp || ''}
                placeholder="9876543210"
                onChange={(v) =>
                  setProfile({ ...profile, digital_id: { ...digitalId, whatsapp: v } })
                }
              />
              <InputField
                label="Website / Portfolio"
                value={digitalId.website || ''}
                onChange={(v) =>
                  setProfile({ ...profile, digital_id: { ...digitalId, website: v } })
                }
              />
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[#141218]/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#5E33B8] flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5" />
                  Extra Links
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setProfile({
                      ...profile,
                      custom_links: [...customLinks, { label: '', url: '' }],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-full bg-[#EFE7FA] text-[#5E33B8] px-3 py-1 text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Link
                </button>
              </div>
              {customLinks.map((lnk, idx) => (
                <div key={idx} className="grid sm:grid-cols-12 gap-2">
                  <input
                    type="text"
                    placeholder="Label (e.g. YouTube)"
                    value={lnk.label || ''}
                    onChange={(e) => {
                      const next = [...customLinks];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setProfile({ ...profile, custom_links: next });
                    }}
                    className="sm:col-span-4 rounded-xl border border-[#141218]/15 bg-[#FAF6F0] px-3 py-2 text-sm"
                  />
                  <input
                    type="url"
                    placeholder="https://..."
                    value={lnk.url || ''}
                    onChange={(e) => {
                      const next = [...customLinks];
                      next[idx] = { ...next[idx], url: e.target.value };
                      setProfile({ ...profile, custom_links: next });
                    }}
                    className="sm:col-span-7 rounded-xl border border-[#141218]/15 bg-[#FAF6F0] px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setProfile({
                        ...profile,
                        custom_links: customLinks.filter((_, i) => i !== idx),
                      })
                    }
                    className="sm:col-span-1 rounded-xl border border-red-200 text-red-600 flex items-center justify-center py-2 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[#141218]/10 max-w-xs">
              <InputField
                label="Change 4-Digit PIN (optional)"
                type="password"
                value={newPin}
                placeholder="New 4-digit PIN"
                onChange={(v) => setNewPin(v.replace(/\D/g, '').slice(0, 4))}
              />
            </div>
          </section>
        </div>

        {/* FLOATING SAVE BAR */}
        <div className="fixed bottom-4 inset-x-4 z-40 max-w-xl mx-auto">
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full bg-[#141218] hover:bg-[#5E33B8] text-white py-4 px-6 font-sans font-bold text-sm sm:text-base shadow-2xl flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4 text-[#D2F836]" />
            <span>{saving ? 'Saving Your Page...' : 'Save Changes & Publish'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

function InputField({ label, value, onChange, type = 'text', placeholder = '' }) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#141218]/70 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-[#141218]/20 bg-[#FAF6F0] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#5E33B8]"
      />
    </div>
  );
}
