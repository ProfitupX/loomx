import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Eye,
  Flame,
  Heart,
  Music,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Users,
  Shirt,
  X,
  Lock,
} from 'lucide-react';
import {
  PRODUCT,
  BUNDLES,
  SIZES,
  SONG_PRESETS,
  RECENT_ORDERS,
  REVIEWS,
  FAQS,
} from './data/productData';
import { fetchStorefrontData } from './lib/loomxApi';
import {
  AtelierSeal,
  FineLineFlourish,
  RetroSparkle,
  VinylDisc,
  RetroCassetteIllustration,
  SoundWaveBars,
  RetroGlobeWireframe,
} from './components/RetroIllustrations';
import TapToPlaySimulator from './components/TapToPlaySimulator';
import CheckoutWorkflow from './components/CheckoutWorkflow';
import AdminPanel from './components/AdminPanel';

export default function App() {
  const [view, setView] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      (window.location.pathname === '/admin' || window.location.hash === '#admin')
    ) {
      return 'admin';
    }
    return 'product';
  }); // 'product' | 'checkout' | 'admin'
  const [isBagOpen, setIsBagOpen] = useState(false);

  const [storeSettings, setStoreSettings] = useState(null);
  const [bundles, setBundles] = useState(BUNDLES);
  const [sizes, setSizes] = useState(SIZES);
  const [songPresets, setSongPresets] = useState(SONG_PRESETS);
  const [reviews, setReviews] = useState(REVIEWS);
  const [faqs, setFaqs] = useState(FAQS);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedBundle, setSelectedBundle] = useState(BUNDLES[0]);
  const [selectedSize, setSelectedSize] = useState(SIZES[2]); // Default L
  const [selectedSong, setSelectedSong] = useState(SONG_PRESETS[0]);
  const [customSpotifyUrl, setCustomSpotifyUrl] = useState('');
  const [dedicationName, setDedicationName] = useState('');
  const [dedicationNote, setDedicationNote] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const loadStorefront = async () => {
    const res = await fetchStorefrontData();
    setStoreSettings(res.settings);
    setBundles(res.bundles);
    setSizes(res.sizes);
    setSongPresets(res.songs);
    setReviews(res.reviews);
    setFaqs(res.faqs);
    if (res.bundles?.length) {
      setSelectedBundle((prev) => res.bundles.find((b) => b.id === prev.id) || res.bundles[0]);
    }
    if (res.sizes?.length) {
      setSelectedSize((prev) => res.sizes.find((s) => s.label === prev.label) || res.sizes[0]);
    }
    if (res.songs?.length) {
      setSelectedSong((prev) => res.songs.find((s) => s.id === prev.id) || res.songs[0]);
    }
  };

  useEffect(() => {
    loadStorefront();
    const handleHashChange = () => {
      if (window.location.hash === '#admin' || window.location.pathname === '/admin') {
        setView('admin');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const [secondsLeft, setSecondsLeft] = useState(2 * 3600 + 47 * 60 + 19);
  const [liveViewers, setLiveViewers] = useState(24);
  const [recentOrderIdx, setRecentOrderIdx] = useState(0);
  const [showSocialToast, setShowSocialToast] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 180 ? prev - 1 : 2 * 3600 + 47 * 60 + 19));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const viewerTimer = setInterval(() => {
      setLiveViewers((v) => {
        const delta = Math.random() > 0.5 ? 1 : -1;
        return Math.min(36, Math.max(18, v + delta));
      });
    }, 6000);

    const toastTimer = setInterval(() => {
      setRecentOrderIdx((idx) => (idx + 1) % RECENT_ORDERS.length);
    }, 8000);

    return () => {
      clearInterval(viewerTimer);
      clearInterval(toastTimer);
    };
  }, []);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const formattedAdvance = Number.isInteger(selectedBundle.advance)
    ? `${selectedBundle.advance}`
    : selectedBundle.advance.toFixed(2);
  const formattedCod = Number.isInteger(selectedBundle.cod)
    ? `${selectedBundle.cod}`
    : selectedBundle.cod.toFixed(2);

  const goToCheckout = () => {
    setIsBagOpen(false);
    setView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToProduct = () => {
    if (window.location.hash === '#admin' || window.location.pathname === '/admin') {
      window.history.replaceState(null, '', '/');
    }
    setView('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToAdmin = () => {
    window.history.replaceState(null, '', '/#admin');
    setView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (view === 'admin') {
    return <AdminPanel onExitAdmin={goToProduct} onDataMutated={loadStorefront} />;
  }

  const offerPriceDisplay = storeSettings?.offer_price ?? PRODUCT.offerPrice;
  const realPriceDisplay = storeSettings?.real_price ?? PRODUCT.realPrice;
  const currentRecent = RECENT_ORDERS[recentOrderIdx];

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#F6F1E8] text-[#191716] luxury-grain pb-20 md:pb-0">
      {/* 1. SIMPLE ANNOUNCEMENT BAR */}
      <div className="bg-[#EFE8DB] text-[#191716] py-2 overflow-hidden border-b border-[#191716]/10">
        <div className="animate-marquee flex items-center gap-8 text-xs font-medium whitespace-nowrap">
          {[...Array(2)].map((_, loopIdx) => (
            <div key={loopIdx} className="flex items-center gap-8">
              <span className="text-[#15803D] font-semibold">Loomx® Spotify Smart Tee</span>
              <span className="text-[#191716]/30">•</span>
              <span>Offer Price ₹999 (Real Price ₹1,199)</span>
              <span className="text-[#191716]/30">•</span>
              <span className="text-[#15803D] font-semibold">50% UPI + 50% Cash on Delivery</span>
              <span className="text-[#191716]/30">•</span>
              <span>Play Trending Tamil &amp; Favorite Songs With One Tap</span>
              <span className="text-[#191716]/30">•</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. PROMINENT BRAND HEADER (BIG CRISP LOOMX LOGO) */}
      <header className="sticky top-0 z-40 bg-[#F6F1E8]/92 backdrop-blur-md border-b border-[#191716]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={goToProduct}
            className="flex items-center cursor-pointer shrink-0 py-1"
            aria-label="Loomx Home"
          >
            <img
              src="/images/logo-dark.png"
              alt="Loomx"
              className="h-8 sm:h-10 w-auto object-contain"
            />
          </button>

          {view === 'product' ? (
            <nav className="hidden md:flex items-center gap-8 font-sans font-medium text-sm text-[#191716]/75">
              <a href="#product-drop" className="hover:text-[#191716] transition-colors">
                The Tee
              </a>
              <a href="#how-it-works" className="hover:text-[#191716] transition-colors">
                How It Plays
              </a>
              <a href="#vibe-check" className="hover:text-[#191716] transition-colors">
                For Couples
              </a>
              <a href="#reviews" className="hover:text-[#191716] transition-colors">
                Reviews
              </a>
              <a href="#faq" className="hover:text-[#191716] transition-colors">
                FAQ
              </a>
            </nav>
          ) : (
            <span className="hidden md:inline-block text-sm font-medium text-[#191716]/65">
              Secure Checkout
            </span>
          )}

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#191716]/20 bg-white hover:border-[#191716] px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Bag ({selectedBundle.qty})</span>
            </button>
            {view === 'product' && (
              <button
                type="button"
                onClick={goToCheckout}
                className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#191716] hover:bg-[#1DB954] text-white hover:text-[#191716] px-5 py-2.5 font-sans font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                <span>Buy Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ROUTE SWITCHER: PRODUCT PAGE vs. CHECKOUT WORKFLOW */}
      {view === 'checkout' ? (
        <CheckoutWorkflow
          settings={storeSettings}
          selectedBundle={selectedBundle}
          selectedSize={selectedSize}
          selectedSong={selectedSong}
          customSpotifyUrl={customSpotifyUrl}
          dedicationName={dedicationName}
          dedicationNote={dedicationNote}
          onBackToProduct={goToProduct}
          onOrderCreated={loadStorefront}
        />
      ) : (
        <main id="top" className="w-full max-w-full overflow-hidden">
          {/* 3. HERO SINGLE-PRODUCT LUXURY SHOWCASE */}
          <section
            id="product-drop"
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-12"
          >
            {/* Subtle Scarcity & Live Collectors Strip */}
            <div className="mb-6 sm:mb-8 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#191716]/10 bg-white/80 backdrop-blur-sm px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs sm:text-sm">
                <span className="inline-flex h-2 w-2 rounded-full bg-[#1DB954] animate-ping" />
                <span className="text-[#191716]/70">Limited Drop closes in</span>
                <span className="font-semibold text-[#191716]">
                  {hrs}h {mins}m {secs}s
                </span>
              </div>
              <div className="flex items-center gap-4 text-xs sm:text-sm text-[#191716]/70">
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-[#1DB954]" />
                  {liveViewers} viewing now
                </span>
                <span className="hidden sm:inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-[#1DB954] text-[#1DB954]" />
                  {PRODUCT.rating} ({PRODUCT.reviewCount.toLocaleString()} reviews)
                </span>
              </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* LEFT COLUMN: Clear Headline + Warm Ivory Product Gallery */}
              <div className="lg:col-span-6 min-w-0 w-full space-y-5">
                <div className="relative space-y-3">
                  <div className="inline-flex items-center gap-2 text-xs font-medium text-[#15803D]">
                    <Music className="w-3.5 h-3.5" />
                    <span>240 GSM Oversized Smartwear</span>
                  </div>

                  <h1 className="font-serif text-[2.35rem] sm:text-5xl xl:text-[3.65rem] font-semibold leading-[1.03] tracking-tight text-[#191716]">
                    Wear the{' '}
                    <span className="relative inline-block italic font-normal text-[#191716]">
                      favorite song
                      <FineLineFlourish className="w-full h-2.5 -mt-0.5" color="#1DB954" />
                    </span>{' '}
                    you share together.
                  </h1>

                  <p className="text-sm sm:text-base text-[#191716]/70 max-w-lg leading-relaxed">
                    Soft 240 GSM heavyweight cotton tee made for music lovers. Tap any phone on the tee to play a Spotify song with your favorite people.
                  </p>
                </div>

                {/* Light Warm Ivory Gallery Frame */}
                <div className="relative rounded-3xl border border-[#191716]/12 bg-white p-3 sm:p-4 lux-card overflow-hidden">
                  <div className="relative aspect-[3/3.65] rounded-2xl overflow-hidden bg-[#EFE8DB]">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={PRODUCT.images[activeImageIdx].id}
                        src={PRODUCT.images[activeImageIdx].src}
                        alt={PRODUCT.images[activeImageIdx].caption}
                        initial={{ opacity: 0, scale: 0.985 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.015 }}
                        transition={{ duration: 0.3 }}
                        className="w-full h-full object-cover object-top"
                      />
                    </AnimatePresence>

                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-white/90 backdrop-blur-md border border-[#191716]/10 text-[#191716] px-3 py-1 text-xs font-medium">
                        240 GSM Cotton
                      </span>
                      <span className="rounded-full bg-[#1DB954] text-white px-3 py-1 text-xs font-semibold">
                        50% COD
                      </span>
                    </div>

                    <div className="absolute top-3 right-3 w-20 h-20 sm:w-22 sm:h-22">
                      <AtelierSeal
                        top="Offer"
                        main={`₹${offerPriceDisplay}`}
                        bottom={`₹${realPriceDisplay}`}
                        className="w-full h-full"
                      />
                    </div>

                    <div className="absolute bottom-3 inset-x-3 rounded-xl bg-white/90 backdrop-blur-md border border-[#191716]/10 px-4 py-2.5 flex items-center justify-between gap-2 text-[#191716]">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#15803D]">
                          {PRODUCT.images[activeImageIdx].label}
                        </p>
                        <p className="text-xs text-[#191716]/70 truncate">
                          {PRODUCT.images[activeImageIdx].caption}
                        </p>
                      </div>
                      <SoundWaveBars active count={9} />
                    </div>
                  </div>

                  {/* Front / Back Switcher on Warm Cream */}
                  <div className="grid grid-cols-2 gap-2.5 mt-3">
                    {PRODUCT.images.map((img, idx) => (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        className={`flex items-center gap-2.5 rounded-xl border p-2 text-left transition cursor-pointer min-w-0 ${
                          activeImageIdx === idx
                            ? 'border-[#191716] bg-[#FAF6EE] text-[#191716]'
                            : 'border-[#191716]/12 bg-white text-[#191716]/65 hover:border-[#191716]/40'
                        }`}
                      >
                        <img
                          src={img.src}
                          alt={img.label}
                          className="w-11 h-11 rounded-lg object-cover object-top shrink-0 border border-[#191716]/10"
                        />
                        <div className="min-w-0">
                          <p className="font-sans font-semibold text-xs truncate">{img.label}</p>
                          <p className="text-[11px] text-[#15803D] font-medium">View angle</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Luxury Product Configurator */}
              <div className="lg:col-span-6 min-w-0 w-full">
                <div className="rounded-3xl border border-[#191716]/10 bg-white p-5 sm:p-8 lux-card space-y-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#191716]/60">
                        Loomx® Smartwear
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#191716]">
                        <Star className="w-3.5 h-3.5 fill-[#1DB954] text-[#1DB954]" />
                        {PRODUCT.rating} ({PRODUCT.reviewCount})
                      </span>
                    </div>
                    <h2 className="font-serif text-3xl sm:text-4xl font-semibold mt-1.5">
                      {storeSettings?.product_name || PRODUCT.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#191716]/65 mt-1">
                      {storeSettings?.fabric || PRODUCT.fabric}
                    </p>
                  </div>

                  {/* Price Anchoring Card */}
                  <div className="rounded-2xl border border-[#191716]/10 bg-[#FAF6EE] p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <span className="font-sans text-3xl sm:text-4xl font-bold text-[#191716]">
                        ₹{selectedBundle.price}
                      </span>
                      <span className="text-base sm:text-lg line-through text-[#191716]/40">
                        ₹{selectedBundle.compareAt}
                      </span>
                      <span className="rounded-full bg-[#1DB954]/15 border border-[#1DB954]/35 px-2.5 py-0.5 text-xs font-semibold text-[#15803D]">
                        {selectedBundle.saveText}
                      </span>
                    </div>
                    <div className="w-full sm:w-auto text-xs sm:text-sm text-[#191716]/85 bg-white border border-[#191716]/10 rounded-xl px-3 py-1.5">
                      Pay <strong className="text-[#191716]">₹{formattedAdvance}</strong> via UPI now • Rest on delivery
                    </div>
                  </div>

                  {/* 1. Drop Pack Selector */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-semibold flex items-center gap-1.5 text-[#191716]">
                        <Users className="w-4 h-4 text-[#15803D]" />
                        Choose Pack
                      </label>
                      <span className="text-xs text-[#191716]/55">
                        Most couples buy 2 Tees
                      </span>
                    </div>

                    <div className="grid gap-2.5">
                      {bundles.map((bundle) => {
                        const active = selectedBundle.id === bundle.id;
                        return (
                          <button
                            key={bundle.id}
                            type="button"
                            onClick={() => setSelectedBundle(bundle)}
                            className={`w-full rounded-2xl border p-3.5 text-left transition flex items-center justify-between gap-3 cursor-pointer min-w-0 ${
                              active
                                ? 'border-[#191716] bg-[#FAF6EE] shadow-xs'
                                : 'border-[#191716]/12 bg-white hover:border-[#191716]/40'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                  active
                                    ? 'bg-[#191716] border-[#191716]'
                                    : 'border-[#191716]/35 bg-white'
                                }`}
                              >
                                {active && <Check className="w-2.5 h-2.5 text-white" />}
                              </div>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-sans font-semibold text-sm text-[#191716]">
                                    {bundle.name}
                                  </span>
                                  <span className="rounded-full bg-[#1DB954]/15 text-[#15803D] px-2 py-0.5 text-[11px] font-medium">
                                    {bundle.badge}
                                  </span>
                                </div>
                                <p className="text-xs text-[#191716]/60 truncate mt-0.5">
                                  {bundle.tagline}
                                </p>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="block font-sans font-bold text-sm sm:text-base">
                                ₹{bundle.price}
                              </span>
                              <span className="block text-xs line-through text-[#191716]/40">
                                ₹{bundle.compareAt}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Size Selector (Clean Size Labels Only — No Chest Numbers) */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-sm font-semibold flex items-center gap-1.5 text-[#191716]">
                        <Shirt className="w-4 h-4 text-[#15803D]" />
                        Select Size
                      </label>
                      <span className="text-xs text-[#C2410C] font-medium flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5" />
                        Only {selectedSize.stock} left in {selectedSize.label}
                      </span>
                    </div>

                    <div className="grid grid-cols-5 gap-2">
                      {sizes.map((sz) => {
                        const active = selectedSize.label === sz.label;
                        return (
                          <button
                            key={sz.label}
                            type="button"
                            onClick={() => setSelectedSize(sz)}
                            className={`rounded-xl border py-3 text-center font-sans font-semibold text-sm transition cursor-pointer ${
                              active
                                ? 'border-[#191716] bg-[#191716] text-white'
                                : 'border-[#191716]/15 bg-white text-[#191716] hover:border-[#191716]/45'
                            }`}
                          >
                            {sz.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Personalize Song & Favorite Person */}
                  <div className="rounded-2xl border border-[#191716]/12 bg-[#FAF6EE] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label className="font-sans font-semibold text-sm flex items-center gap-1.5">
                        <Heart className="w-4 h-4 text-[#1DB954] fill-[#1DB954]" />
                        Link Your Spotify Song &amp; Favorite Person
                      </label>
                      <span className="text-xs font-medium text-[#15803D]">
                        Complimentary
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {songPresets.map((song) => {
                        const active = selectedSong.id === song.id;
                        return (
                          <button
                            key={song.id}
                            type="button"
                            onClick={() => setSelectedSong(song)}
                            className={`rounded-xl border p-2.5 text-left transition cursor-pointer min-w-0 ${
                              active
                                ? 'border-[#191716] bg-white shadow-xs'
                                : 'border-[#191716]/10 bg-white/60 hover:border-[#191716]/35'
                            }`}
                          >
                            <p className="text-[11px] font-medium text-[#15803D] mb-0.5">
                              {song.mood}
                            </p>
                            <p className="font-sans font-semibold text-xs truncate text-[#191716]">
                              {song.title}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={dedicationName}
                        onChange={(e) => setDedicationName(e.target.value)}
                        placeholder="Favorite Person's Name (optional)"
                        className="w-full rounded-xl border border-[#191716]/15 bg-white px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#191716]"
                      />
                      <input
                        type="url"
                        value={customSpotifyUrl}
                        onChange={(e) => setCustomSpotifyUrl(e.target.value)}
                        placeholder="Spotify Song/Playlist URL (optional)"
                        className="w-full rounded-xl border border-[#191716]/15 bg-white px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#191716]"
                      />
                    </div>
                    <input
                      type="text"
                      value={dedicationNote}
                      onChange={(e) => setDedicationNote(e.target.value)}
                      placeholder={selectedSong.dedicationPlaceholder}
                      className="w-full rounded-xl border border-[#191716]/15 bg-white px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#191716]"
                    />
                  </div>

                  {/* Dual Actions: Add to Bag + Buy Now */}
                  <div className="grid sm:grid-cols-12 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsBagOpen(true)}
                      className="sm:col-span-5 rounded-full border border-[#191716] bg-white hover:bg-[#FAF6EE] py-3.5 px-4 font-sans font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Add to Bag
                    </button>
                    <button
                      type="button"
                      onClick={goToCheckout}
                      className="sm:col-span-7 rounded-full bg-[#191716] hover:bg-[#1DB954] text-white hover:text-[#191716] py-3.5 px-5 font-sans font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>Buy Now — Pay ₹{formattedAdvance}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Clean Human-Styled Service Guarantees */}
                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#191716]/10 text-center text-xs sm:text-sm font-medium text-[#191716]/75">
                    <div className="flex flex-col items-center gap-1">
                      <Truck className="w-4 h-4 text-[#15803D]" />
                      <span>Free Pan-India</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                      <span>50% UPI + COD</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <Clock className="w-4 h-4 text-[#15803D]" />
                      <span>7-Day Exchange</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4. SIMPLE TRUST BAR */}
          <section className="border-y border-[#191716]/10 bg-white/80 py-7 px-4 sm:px-6">
            <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { big: '12,000+', sub: 'Happy Buyers Across India' },
                { big: '4.9 ★', sub: 'Customer Rating' },
                { big: '240 GSM', sub: 'Soft Heavyweight Cotton' },
                { big: '50% COD', sub: 'Half UPI Now, Half on Delivery' },
              ].map((stat) => (
                <div key={stat.big} className="flex items-center gap-3">
                  <RetroSparkle className="w-5 h-5 shrink-0" color="#1DB954" />
                  <div className="min-w-0">
                    <p className="font-serif text-2xl sm:text-3xl font-semibold leading-none">
                      {stat.big}
                    </p>
                    <p className="text-xs sm:text-sm text-[#191716]/65 mt-1">{stat.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 5. SIMPLE TAP-TO-PLAY DEMO */}
          <TapToPlaySimulator selectedSong={selectedSong} dedicationName={dedicationName} />

          {/* 6. STORY SECTION (CLEAR & SIMPLE) */}
          <section id="vibe-check" className="py-10 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#15803D]">
                  <RetroGlobeWireframe className="w-4 h-4" />
                  <span>Made For Music Lovers</span>
                </div>
                <h2 className="font-serif text-3xl sm:text-5xl font-semibold mt-1">
                  One tee. <span className="italic font-normal">Memories you can play.</span>
                </h2>
              </div>
            </div>

            <div className="grid md:grid-cols-12 gap-6">
              <div className="md:col-span-5 rounded-3xl border border-[#191716]/10 bg-[#EFE8DB] p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div>
                  <span className="text-xs font-semibold bg-white text-[#15803D] px-3 py-1 rounded-full">
                    Couple &amp; Bestie Gift
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold mt-4 leading-snug">
                    Gift a song they can wear.
                  </h3>
                  <p className="text-sm text-[#191716]/70 mt-2 leading-relaxed">
                    Great for partners, best friends, birthdays, and college gangs—just tap a phone on the tee and the song starts playing on Spotify.
                  </p>
                </div>
                <RetroCassetteIllustration
                  songTitle={
                    selectedSong.id === 'custom-link' ? 'Your Custom Song' : selectedSong.title
                  }
                  person={dedicationName || 'Favorite Person'}
                />
              </div>

              <div className="md:col-span-7 rounded-3xl border border-[#191716]/10 bg-white text-[#191716] p-6 sm:p-7 lux-card grid sm:grid-cols-2 gap-6 items-center">
                <div className="rounded-2xl overflow-hidden border border-[#191716]/10 bg-[#EFE8DB] aspect-[3/3.7]">
                  <img
                    src="/images/tee-back.png"
                    alt="Loomx Smart Tee Back Print"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#15803D]">
                      Fabric &amp; Print Quality
                    </span>
                    <VinylDisc className="w-9 h-9" />
                  </div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold leading-tight">
                    Retro art meets{' '}
                    <span className="italic font-normal text-[#15803D]">Spotify music.</span>
                  </h3>
                  <ul className="space-y-2.5 text-sm text-[#191716]/75">
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                      <span>Long-lasting print on soft 240 GSM charcoal black cotton.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                      <span>Comfortable oversized fit for both men and women.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                      <span>100% wash-safe, zero battery, and works anytime.</span>
                    </li>
                  </ul>
                  <button
                    type="button"
                    onClick={goToCheckout}
                    className="inline-flex items-center gap-2 rounded-full bg-[#191716] hover:bg-[#1DB954] text-white hover:text-[#191716] font-sans font-semibold text-sm px-6 py-3 transition-colors cursor-pointer"
                  >
                    Buy Now — Pay ₹{formattedAdvance} <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 7. REAL BUYER REVIEWS */}
          <section id="reviews" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-semibold text-[#15803D]">Buyer Reviews</span>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold mt-1">
                  Loved by couples, friends &amp; music fans.
                </h2>
              </div>
              <p className="text-sm font-semibold text-[#191716]">4.9 / 5.0 Rating</p>
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              {reviews.map((rev) => (
                <div
                  key={rev.name}
                  className="rounded-3xl border border-[#191716]/10 bg-white p-6 lux-card flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-0.5">
                        {[...Array(rev.rating)].map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-[#1DB954] text-[#1DB954]" />
                        ))}
                      </div>
                      <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#FAF6EE] text-[#191716]/75">
                        {rev.tag}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#191716]/80">
                      &ldquo;{rev.quote}&rdquo;
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#191716]/10 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-sans font-semibold text-sm">{rev.name}</p>
                      <p className="text-xs text-[#191716]/55">{rev.city}</p>
                    </div>
                    <span className="text-xs font-medium text-[#15803D] bg-[#1DB954]/12 px-2.5 py-1 rounded-full truncate max-w-[160px]">
                      {rev.track}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 8. FAQ ACCORDION */}
          <section id="faq" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <span className="text-xs font-semibold text-[#15803D]">Questions &amp; Answers</span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold mt-1">
                Common Questions
              </h2>
            </div>

            <div className="space-y-3">
              {faqs.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={item.q}
                    className="rounded-2xl border border-[#191716]/12 bg-white overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-sans font-semibold text-sm sm:text-base cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180 text-[#1DB954]' : 'text-[#191716]/50'
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-4 text-sm text-[#191716]/75 leading-relaxed border-t border-[#191716]/8 pt-3">
                            {item.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      )}

      {/* FOOTER (NO UPI ID EXPOSED, SMARTWEAR ONLY) */}
      <footer className="bg-[#191716] text-[#F6F1E8] pt-12 pb-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-white/10">
          <div className="space-y-3">
            <img src="/images/logo.png" alt="Loomx" className="h-9 w-auto object-contain" />
            <p className="font-serif italic text-xl text-[#1ED760]">
              Wear your song. Share it with your favorite people.
            </p>
            <p className="text-xs sm:text-sm text-white/65">
              www.loomx.in • Express Pan-India Delivery • 50% UPI + 50% Cash on Delivery
            </p>
          </div>
          {view === 'product' && (
            <button
              type="button"
              onClick={goToCheckout}
              className="rounded-full bg-[#1DB954] hover:bg-white text-[#191716] font-sans font-semibold text-sm px-6 py-3.5 transition-colors cursor-pointer"
            >
              Buy Now — ₹{selectedBundle.price}
            </button>
          )}
        </div>
        <div className="max-w-7xl mx-auto pt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-white/50">
          <span>© {new Date().getFullYear()} Loomx® Smartwear. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <span>50% Advance UPI + 50% Cash on Delivery</span>
            <button
              type="button"
              onClick={goToAdmin}
              title="Admin Access"
              aria-label="Admin Access"
              className="text-white/30 hover:text-[#1ED760] transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>

      {/* SLIDE-OVER SHOPPING BAG DRAWER */}
      <AnimatePresence>
        {isBagOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsBagOpen(false)}
              className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#FAF6EE] text-[#191716] shadow-2xl flex flex-col justify-between p-6 border-l border-[#191716]/10"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-[#191716]/10 pb-4">
                  <div>
                    <p className="text-xs text-[#191716]/55 font-medium">Loomx®</p>
                    <h2 className="font-serif text-2xl font-semibold">Your Shopping Bag</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsBagOpen(false)}
                    className="w-9 h-9 rounded-full border border-[#191716]/15 flex items-center justify-center hover:bg-white cursor-pointer"
                    aria-label="Close bag"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="rounded-2xl border border-[#191716]/10 bg-white p-4 flex gap-3.5 items-center">
                  <img
                    src="/images/tee-back.png"
                    alt="Loomx SoundTee"
                    className="w-16 h-20 rounded-xl object-cover object-top shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-sans font-semibold text-sm truncate">{selectedBundle.name}</p>
                    <p className="text-xs text-[#191716]/60 mt-0.5">
                      {selectedBundle.qty}x SoundTee • Size {selectedSize.label}
                    </p>
                    <p className="text-xs font-medium text-[#15803D] bg-[#1DB954]/12 inline-block px-2 py-0.5 rounded mt-1.5 truncate max-w-full">
                      ♫ {selectedSong.id === 'custom-link' ? 'Custom Link' : selectedSong.title}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-sans font-bold text-base">₹{selectedBundle.price}</p>
                    <p className="text-xs line-through text-[#191716]/40">
                      ₹{selectedBundle.compareAt}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#191716]/10 bg-white p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#191716]/65">50% Advance Now (UPI)</span>
                    <span className="font-semibold text-[#191716]">₹{formattedAdvance}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#191716]/65">50% Cash on Delivery</span>
                    <span className="font-semibold text-[#191716]">₹{formattedCod}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#191716]/10">
                    <span className="text-[#191716]/65">Pan-India Shipping</span>
                    <span className="text-[#15803D] font-semibold">Free</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#191716]/10">
                <button
                  type="button"
                  onClick={goToCheckout}
                  className="w-full rounded-full bg-[#191716] hover:bg-[#1DB954] text-white hover:text-[#191716] py-4 px-6 font-sans font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <p className="text-center text-xs text-[#191716]/55">
                  Next: Delivery Address → 50% UPI Payment
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* SUBTLE SOCIAL PROOF TOAST (Desktop product view only) */}
      <AnimatePresence>
        {view === 'product' && showSocialToast && (
          <motion.div
            key={recentOrderIdx}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            className="hidden md:flex fixed bottom-5 left-5 z-30 max-w-xs items-center gap-3 rounded-2xl border border-[#191716]/12 bg-white/95 backdrop-blur-md p-3 lux-card"
          >
            <img
              src="/images/tee-front.png"
              alt="Recent drop order"
              className="w-10 h-10 rounded-xl object-cover shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="font-sans font-semibold text-xs truncate">
                {currentRecent.name} • {currentRecent.city}
              </p>
              <p className="text-xs text-[#191716]/65 truncate">{currentRecent.pack}</p>
              <p className="text-[11px] font-medium text-[#15803D] truncate mt-0.5">
                ♫ {currentRecent.song} • {currentRecent.ago}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSocialToast(false)}
              aria-label="Dismiss notification"
              className="text-[#191716]/40 hover:text-[#191716] p-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STICKY MOBILE BOTTOM BUY BAR */}
      {view === 'product' && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#191716]/10 bg-white/95 backdrop-blur-md text-[#191716] px-4 py-2.5 flex items-center justify-between gap-3 shadow-lg">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="font-sans font-bold text-lg text-[#191716]">
                ₹{selectedBundle.price}
              </span>
              <span className="text-xs line-through text-[#191716]/40">
                ₹{selectedBundle.compareAt}
              </span>
            </div>
            <p className="text-xs font-medium text-[#15803D] truncate">
              Pay ₹{formattedAdvance} now • Rest COD
            </p>
          </div>
          <button
            type="button"
            onClick={goToCheckout}
            className="shrink-0 rounded-full bg-[#191716] text-white font-sans font-semibold text-xs sm:text-sm px-5 py-3 flex items-center gap-1.5 cursor-pointer"
          >
            <span>Buy Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
