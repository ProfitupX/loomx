import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  History,
  Music2,
  Radio,
  RefreshCw,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  Wifi,
  AlertCircle,
} from 'lucide-react';
import { SONG_PRESETS } from '../data/productData';
import {
  AfterglowAsterisk,
  SoundWaveBars,
  VinylDisc,
} from './RetroIllustrations';

const RECENT_SCANS_KEY = 'loomx_nfc_recent_scans';

function extractSpotifyEmbedUrl(url) {
  if (!url) return '';
  const match = url.match(/open\.spotify\.com\/(track|playlist|album|episode)\/([a-zA-Z0-9]+)/);
  if (match) {
    return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`;
  }
  return '';
}

function decodeNdefRecords(message) {
  const records = [];
  let detectedUrl = '';
  let detectedText = '';
  let detectedTitle = '';

  for (const record of message?.records || []) {
    try {
      if (record.recordType === 'url') {
        const decoder = new TextDecoder();
        const url = decoder.decode(record.data);
        records.push({ type: 'URL', value: url });
        if (!detectedUrl) detectedUrl = url;
      } else if (record.recordType === 'text') {
        const decoder = new TextDecoder(record.encoding || 'utf-8');
        const text = decoder.decode(record.data);
        records.push({ type: 'Text', value: text });
        if (text.startsWith('http') && !detectedUrl) {
          detectedUrl = text;
        } else if (!detectedText) {
          detectedText = text;
        }
      } else if (record.recordType === 'mime' && record.mediaType === 'application/json') {
        const json = JSON.parse(new TextDecoder().decode(record.data));
        records.push({ type: 'JSON', value: JSON.stringify(json) });
        if (json.spotifyUrl) detectedUrl = json.spotifyUrl;
        if (json.songTitle) detectedTitle = json.songTitle;
        if (json.note) detectedText = json.note;
      } else {
        const raw = new TextDecoder().decode(record.data);
        records.push({ type: record.recordType || 'Data', value: raw });
        if (raw.includes('http') && !detectedUrl) {
          const m = raw.match(/https?:\/\/[^\s]+/);
          if (m) detectedUrl = m[0];
        }
      }
    } catch {
      records.push({ type: record.recordType || 'Raw', value: 'Binary record' });
    }
  }

  return { records, detectedUrl, detectedText, detectedTitle };
}

export default function NfcScannerPortal({ songs = SONG_PRESETS, onBackToStore, onOpenAr }) {
  const [mode, setMode] = useState('scan'); // 'scan' | 'write'
  const isNfcSupported =
    typeof window !== 'undefined' && 'NDEFReader' in window && window.isSecureContext;

  // Scanner state
  const [scanStatus, setScanStatus] = useState('idle'); // 'idle' | 'scanning' | 'found' | 'error'
  const [scanMessage, setScanMessage] = useState('');
  const [scannedTag, setScannedTag] = useState(null);
  const abortControllerRef = useRef(null);

  // Recent scan history
  const [recentScans, setRecentScans] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(RECENT_SCANS_KEY) || '[]');
    } catch {
      return [];
    }
  });

  // Writer state
  const [selectedPreset, setSelectedPreset] = useState(songs[0] || SONG_PRESETS[0]);
  const [customSongUrl, setCustomSongUrl] = useState('');
  const [customSongTitle, setCustomSongTitle] = useState('');
  const [writeStatus, setWriteStatus] = useState('idle'); // 'idle' | 'writing' | 'success' | 'error'
  const [writeMsg, setWriteMsg] = useState('');

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const saveScanToHistory = (entry) => {
    setRecentScans((prev) => {
      const next = [entry, ...prev.filter((item) => item.url !== entry.url || item.serial !== entry.serial)].slice(0, 8);
      try {
        localStorage.setItem(RECENT_SCANS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota issues
      }
      return next;
    });
  };

  const startNfcScan = async () => {
    if (!isNfcSupported) {
      setScanStatus('error');
      setScanMessage(
        'Web NFC scanning works in Google Chrome on Android phones. On iPhone or desktop, tap a preset below to preview.'
      );
      return;
    }

    try {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setScanStatus('scanning');
      setScanMessage('Hold your phone near the Loomx tee NFC tag...');

      const ndef = new window.NDEFReader();
      await ndef.scan({ signal: controller.signal });

      ndef.onreadingerror = () => {
        setScanStatus('error');
        setScanMessage('Could not read that tag cleanly. Hold steady for 1 second and try again.');
      };

      ndef.onreading = (event) => {
        const { records, detectedUrl, detectedText, detectedTitle } = decodeNdefRecords(event.message);
        const tagData = {
          serial: event.serialNumber || 'Loomx Tag',
          url: detectedUrl,
          text: detectedText,
          title:
            detectedTitle ||
            (detectedUrl?.includes('spotify') ? 'Spotify Track Ready' : detectedText || 'Loomx Smart Tag'),
          records,
          scannedAt: new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        };
        setScannedTag(tagData);
        setScanStatus('found');
        setScanMessage('Tag scanned successfully!');
        saveScanToHistory(tagData);
      };
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setScanStatus('error');
        setScanMessage(err?.message || 'NFC permission denied or turned off in phone settings.');
      }
    }
  };

  const stopNfcScan = () => {
    abortControllerRef.current?.abort();
    setScanStatus('idle');
    setScanMessage('');
  };

  const targetWriteUrl = useMemo(() => {
    if (customSongUrl.trim()) return customSongUrl.trim();
    return selectedPreset?.spotifyUrl || 'https://open.spotify.com/search/Kanimaa%20Santhosh%20Narayanan';
  }, [customSongUrl, selectedPreset]);

  const targetWriteTitle = useMemo(() => {
    if (customSongTitle.trim()) return customSongTitle.trim();
    if (customSongUrl.trim()) return 'Custom Spotify Song';
    return selectedPreset?.title || 'Kanimaa (Retro)';
  }, [customSongTitle, customSongUrl, selectedPreset]);

  const handleWriteToTag = async (e) => {
    e.preventDefault();
    if (!targetWriteUrl.startsWith('http')) {
      setWriteStatus('error');
      setWriteMsg('Please enter a valid Spotify link starting with https://');
      return;
    }

    if (!isNfcSupported) {
      setWriteStatus('error');
      setWriteMsg('Writing directly to a tag requires Google Chrome on an Android phone with NFC enabled.');
      return;
    }

    try {
      setWriteStatus('writing');
      setWriteMsg('Hold the back of your phone on the Loomx tee NFC tag now...');
      const ndef = new window.NDEFReader();
      await ndef.write({
        records: [{ recordType: 'url', data: targetWriteUrl }],
      });
      setWriteStatus('success');
      setWriteMsg(`"${targetWriteTitle}" written to your Loomx tee! Any phone can tap to play now.`);
    } catch (err) {
      setWriteStatus('error');
      setWriteMsg(err?.message || 'Write failed. Keep your phone still against the tag and try again.');
    }
  };

  const loadPreviewCard = (preset) => {
    const entry = {
      serial: 'Preview Mode',
      url: preset.spotifyUrl || 'https://open.spotify.com/search/Kanimaa%20Santhosh%20Narayanan',
      text: preset.dedicationPlaceholder || '',
      title: preset.title,
      artist: preset.artist,
      records: [{ type: 'URL', value: preset.spotifyUrl }],
      scannedAt: 'Preview',
    };
    setScannedTag(entry);
    setScanStatus('found');
    setScanMessage('Loaded song preview');
  };

  const embedUrl = useMemo(() => extractSpotifyEmbedUrl(scannedTag?.url), [scannedTag?.url]);

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#141218] luxury-grain pb-16">
      {/* Top Royal Violet Strip */}
      <div className="bg-[#5E33B8] text-white py-2 px-4 text-center text-xs font-medium tracking-wide">
        LOOMX® COMMON NFC SCANNER &amp; SONG PORTAL • WORKS FOR ALL TEES
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#FAF6F0]/92 backdrop-blur-md border-b border-[#141218]/10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <button type="button" onClick={onBackToStore} className="cursor-pointer">
            <img src="/images/logo-dark.png" alt="Loomx" className="h-7 sm:h-8 w-auto object-contain" />
          </button>

          <div className="flex items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                isNfcSupported
                  ? 'bg-[#D2F836] text-[#141218]'
                  : 'bg-[#EFE7FA] text-[#5E33B8]'
              }`}
            >
              {isNfcSupported ? 'NFC Ready' : 'Android Chrome for Live NFC'}
            </span>
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#141218]/15 bg-white hover:border-[#5E33B8] px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Store</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-6 space-y-6">
        {/* Hero Mode Switcher */}
        <section className="relative rounded-[28px] overflow-hidden bg-gradient-to-br from-[#EFE7FA] via-[#DCC9F6] to-[#986AE8] p-5 sm:p-8 lux-card">
          <div className="absolute -top-6 -right-6 opacity-35 pointer-events-none">
            <AfterglowAsterisk color="#F451A4" className="w-28 h-28" />
          </div>

          <div className="relative z-10 space-y-5">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5E33B8]">
                Common Portal For Every Loomx Tee
              </p>
              <h1 className="font-serif text-3xl sm:text-5xl font-semibold leading-tight">
                Scan a tee or{' '}
                <span className="italic font-normal text-[#5E33B8]">update your song.</span>
              </h1>
              <p className="text-sm text-[#141218]/75 max-w-xl">
                No login or ID needed. Scan any Loomx NFC tee to play its song, or write a new Tamil / Spotify track straight onto your tee.
              </p>
            </div>

            {/* Mode Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-full bg-white/80 p-1.5 border border-white gap-1">
                <button
                  type="button"
                  onClick={() => setMode('scan')}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
                    mode === 'scan'
                      ? 'bg-[#141218] text-white shadow-sm'
                      : 'text-[#141218]/70 hover:text-[#141218]'
                  }`}
                >
                  <Radio className="w-4 h-4" />
                  <span>Scan &amp; Read NFC</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('write')}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
                    mode === 'write'
                      ? 'bg-[#5E33B8] text-white shadow-sm'
                      : 'text-[#141218]/70 hover:text-[#141218]'
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  <span>Write Song to Tee</span>
                </button>
              </div>
              {onOpenAr && (
                <button
                  type="button"
                  onClick={onOpenAr}
                  className="inline-flex items-center gap-2 rounded-full bg-[#141218] hover:bg-[#5E33B8] text-[#D2F836] hover:text-white px-5 py-3 text-xs sm:text-sm font-bold transition cursor-pointer shadow-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>GENESIS 001 AR Camera →</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* MODE 1: NFC TAG READER & SCANNER */}
        {mode === 'scan' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Scanner Control Card */}
            <div className="lg:col-span-6 rounded-3xl border border-[#141218]/10 bg-white p-6 lux-card space-y-5 text-center">
              <div className="relative mx-auto w-32 h-32 flex items-center justify-center">
                {scanStatus === 'scanning' && (
                  <>
                    <span className="absolute inset-0 rounded-full bg-[#5E33B8]/20 animate-ping" />
                    <span className="absolute inset-3 rounded-full bg-[#D2F836]/40 animate-pulse" />
                  </>
                )}
                <div
                  className={`relative w-24 h-24 rounded-full flex items-center justify-center border-2 transition-colors ${
                    scanStatus === 'scanning'
                      ? 'bg-[#5E33B8] border-[#D2F836] text-white'
                      : 'bg-[#FAF6F0] border-[#5E33B8]/30 text-[#5E33B8]'
                  }`}
                >
                  <Wifi className="w-10 h-10 rotate-90" />
                </div>
              </div>

              <div className="space-y-1.5">
                <h2 className="font-serif text-2xl font-semibold">
                  {scanStatus === 'scanning' ? 'Listening for NFC Tag...' : 'Ready to Scan Tee'}
                </h2>
                <p className="text-xs sm:text-sm text-[#141218]/65">
                  {scanMessage ||
                    'Press Scan below and hold the back of your Android phone near the tee.'}
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2.5">
                {scanStatus !== 'scanning' ? (
                  <button
                    type="button"
                    onClick={startNfcScan}
                    className="inline-flex items-center gap-2 rounded-full bg-[#141218] hover:bg-[#5E33B8] text-white px-7 py-3.5 text-sm font-bold transition-colors cursor-pointer"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>Start NFC Scan</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopNfcScan}
                    className="inline-flex items-center gap-2 rounded-full bg-[#F451A4] text-white px-7 py-3.5 text-sm font-bold cursor-pointer"
                  >
                    <span>Stop Scanning</span>
                  </button>
                )}
              </div>

              {!isNfcSupported && (
                <div className="rounded-2xl border border-[#5E33B8]/20 bg-[#EFE7FA] p-3.5 text-left text-xs text-[#141218]/80 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-[#5E33B8] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#5E33B8]">Using iPhone or Laptop?</p>
                    <p className="mt-0.5">
                      Browser NFC scanning works on <strong>Android Chrome</strong>. On iPhone, just tap your tee normally at the top of your phone to launch Spotify! You can also test-preview songs below:
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {songs
                        .filter((s) => s.id !== 'custom-link')
                        .map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => loadPreviewCard(preset)}
                            className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#5E33B8] border border-[#5E33B8]/25 cursor-pointer hover:bg-[#D2F836] hover:text-[#141218]"
                          >
                            Test {preset.title}
                          </button>
                        ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Scanned Song Output Card */}
            <div className="lg:col-span-6 space-y-4">
              <AnimatePresence mode="wait">
                {scannedTag ? (
                  <motion.div
                    key={scannedTag.serial + scannedTag.scannedAt}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-3xl border border-[#141218]/10 bg-white p-6 lux-card space-y-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D2F836] px-3 py-1 text-xs font-bold text-[#141218]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Scanned ({scannedTag.scannedAt})
                      </span>
                      <span className="text-xs font-medium text-[#141218]/55 truncate">
                        Tag ID: {scannedTag.serial}
                      </span>
                    </div>

                    <div className="rounded-2xl bg-[#FAF6F0] p-4 flex items-center gap-4">
                      <VinylDisc className="w-16 h-16 shrink-0" accent="#D2F836" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#5E33B8]">Detected Song</p>
                        <h3 className="font-serif text-2xl font-bold truncate">
                          {scannedTag.title}
                        </h3>
                        {scannedTag.artist && (
                          <p className="text-xs text-[#141218]/65 truncate">{scannedTag.artist}</p>
                        )}
                        <div className="mt-2">
                          <SoundWaveBars active count={12} color="#5E33B8" />
                        </div>
                      </div>
                    </div>

                    {scannedTag.text && (
                      <div className="rounded-2xl bg-[#EFE7FA] px-4 py-3 text-sm text-[#141218]">
                        <p className="text-xs font-semibold text-[#5E33B8]">Tag Message</p>
                        <p className="mt-0.5">{scannedTag.text}</p>
                      </div>
                    )}

                    {embedUrl && (
                      <div className="rounded-2xl overflow-hidden bg-[#141218]">
                        <iframe
                          title="Spotify Embedded Player"
                          src={embedUrl}
                          width="100%"
                          height="152"
                          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                          loading="lazy"
                          className="border-0"
                        />
                      </div>
                    )}

                    {scannedTag.url && (
                      <a
                        href={scannedTag.url}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full rounded-full bg-[#1DB954] hover:bg-[#141218] text-white py-3.5 px-5 font-sans font-bold text-sm transition-colors flex items-center justify-center gap-2"
                      >
                        <Music2 className="w-4 h-4" />
                        <span>Open &amp; Play on Spotify</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}

                    {scannedTag.records?.length > 0 && (
                      <div className="border-t border-[#141218]/10 pt-3 space-y-1.5">
                        <p className="text-xs font-semibold text-[#141218]/55">Raw NFC Records</p>
                        {scannedTag.records.map((r, i) => (
                          <div
                            key={i}
                            className="text-xs bg-[#FAF6F0] rounded-lg px-3 py-1.5 flex justify-between gap-2"
                          >
                            <span className="font-semibold text-[#5E33B8] shrink-0">{r.type}</span>
                            <span className="truncate text-[#141218]/75">{r.value}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <div className="rounded-3xl border border-dashed border-[#141218]/20 bg-white/70 p-8 text-center space-y-3">
                    <Sparkles className="w-8 h-8 text-[#5E33B8] mx-auto" />
                    <h3 className="font-serif text-2xl font-semibold">No Tag Scanned Yet</h3>
                    <p className="text-xs sm:text-sm text-[#141218]/65">
                      Scan any Loomx NFC tee to see its linked Spotify song, tag serial number, and play button here.
                    </p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* MODE 2: WRITE / CHANGE SONG ON NFC TAG */}
        {mode === 'write' && (
          <form
            onSubmit={handleWriteToTag}
            className="rounded-3xl border border-[#141218]/10 bg-white p-6 sm:p-8 lux-card space-y-6"
          >
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold">
                Write a Song Onto Your Tee
              </h2>
              <p className="text-xs sm:text-sm text-[#141218]/65 mt-1">
                Pick a trending Tamil song or paste any Spotify link. Once written, any iPhone or Android that taps your tee opens Spotify directly.
              </p>
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5E33B8]">
                1. Pick Trending Song Preset
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {songs
                  .filter((s) => s.id !== 'custom-link')
                  .map((s) => {
                    const active = selectedPreset?.id === s.id && !customSongUrl.trim();
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setSelectedPreset(s);
                          setCustomSongUrl('');
                          setCustomSongTitle('');
                        }}
                        className={`rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                          active
                            ? 'border-[#5E33B8] bg-[#EFE7FA]'
                            : 'border-[#141218]/12 bg-[#FAF6F0] hover:border-[#5E33B8]/50'
                        }`}
                      >
                        <p className="text-[11px] font-bold text-[#5E33B8]">{s.mood}</p>
                        <p className="font-sans font-bold text-sm mt-0.5 truncate">{s.title}</p>
                        <p className="text-xs text-[#141218]/60 truncate">{s.artist}</p>
                      </button>
                    );
                  })}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#141218]/75 mb-1.5">
                  2. Or Paste Custom Spotify Link
                </label>
                <input
                  type="url"
                  value={customSongUrl}
                  onChange={(e) => setCustomSongUrl(e.target.value)}
                  placeholder="https://open.spotify.com/track/..."
                  className="w-full rounded-xl border border-[#141218]/20 bg-[#FAF6F0] px-4 py-3 text-sm focus:outline-none focus:border-[#5E33B8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#141218]/75 mb-1.5">
                  Song Label (optional)
                </label>
                <input
                  type="text"
                  value={customSongTitle}
                  onChange={(e) => setCustomSongTitle(e.target.value)}
                  placeholder="e.g. Our Anniversary Song"
                  className="w-full rounded-xl border border-[#141218]/20 bg-[#FAF6F0] px-4 py-3 text-sm focus:outline-none focus:border-[#5E33B8]"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-[#FAF6F0] border border-[#141218]/10 p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <span className="text-[#141218]/55 block">Link ready to write:</span>
                <span className="font-semibold text-[#5E33B8] truncate block">{targetWriteUrl}</span>
              </div>
              <span className="rounded-full bg-[#D2F836] px-3 py-1 font-bold text-[#141218]">
                {targetWriteTitle}
              </span>
            </div>

            {writeMsg && (
              <div
                className={`rounded-2xl px-4 py-3 text-xs sm:text-sm font-medium ${
                  writeStatus === 'success'
                    ? 'bg-[#D2F836]/40 text-[#141218] border border-[#15803D]/30'
                    : writeStatus === 'error'
                      ? 'bg-red-50 text-red-700 border border-red-200'
                      : 'bg-[#EFE7FA] text-[#5E33B8] border border-[#5E33B8]/25'
                }`}
              >
                {writeMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={writeStatus === 'writing'}
              className="w-full rounded-full bg-[#5E33B8] hover:bg-[#141218] text-white py-4 px-6 font-sans font-bold text-sm sm:text-base transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {writeStatus === 'writing' ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Hold Phone to Tee NFC Tag...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Write Song to NFC Tee</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* RECENT SCANS HISTORY */}
        {recentScans.length > 0 && (
          <section className="rounded-3xl border border-[#141218]/10 bg-white p-6 lux-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold flex items-center gap-2">
                <History className="w-5 h-5 text-[#5E33B8]" />
                Recent Scanned Tees
              </h2>
              <button
                type="button"
                onClick={() => {
                  setRecentScans([]);
                  localStorage.removeItem(RECENT_SCANS_KEY);
                }}
                className="text-xs text-[#141218]/55 hover:text-red-600 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {recentScans.map((item, idx) => (
                <div
                  key={`${item.serial}-${idx}`}
                  className="rounded-2xl border border-[#141218]/10 bg-[#FAF6F0] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{item.title}</p>
                    <p className="text-xs text-[#141218]/60 truncate">
                      {item.serial} • {item.scannedAt}
                    </p>
                  </div>
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 rounded-full bg-[#1DB954] text-white px-3.5 py-1.5 text-xs font-bold"
                    >
                      Play
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
