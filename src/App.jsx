import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Eye,
  Flame,
  Heart,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Users,
  Shirt,
  X,
  Lock,
  User,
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
  AfterglowAsterisk,
  AcidSquiggleRibbon,
  NewDropCircularSticker,
  SoundWaveBars,
} from './components/RetroIllustrations';
import TapToPlaySimulator from './components/TapToPlaySimulator';
import CheckoutWorkflow from './components/CheckoutWorkflow';
import AdminPanel from './components/AdminPanel';
import NfcScannerPortal from './components/NfcScannerPortal';
import UserDashboard from './components/UserDashboard';
import PublicUserView from './components/PublicUserView';

function parseRoute() {
  if (typeof window === 'undefined') return { view: 'product', code: '' };
  const path = window.location.pathname || '/';
  const hash = window.location.hash || '';

  if (path === '/admin' || hash === '#admin') {
    return { view: 'admin', code: '' };
  }
  if (path === '/account' || path === '/login' || path === '/register' || hash === '#account') {
    return { view: 'account', code: '' };
  }
  const pathUserMatch = path.match(/^\/u\/([^/]+)/i);
  if (pathUserMatch) {
    return { view: 'user_view', code: decodeURIComponent(pathUserMatch[1]) };
  }
  const hashUserMatch = hash.match(/^#\/?u\/([^/]+)/i);
  if (hashUserMatch) {
    return { view: 'user_view', code: decodeURIComponent(hashUserMatch[1]) };
  }
  if (
    path === '/portal' ||
    path === '/scan' ||
    hash === '#portal' ||
    hash === '#/portal' ||
    hash === '#scan'
  ) {
    return { view: 'portal', code: '' };
  }
  return { view: 'product', code: '' };
}

export default function App() {
  const initialRoute = parseRoute();
  const [view, setView] = useState(initialRoute.view);
  const [publicUserCode, setPublicUserCode] = useState(initialRoute.code);
  const [isBagOpen, setIsBagOpen] = useState(false);

  const [storeSettings, setStoreSettings] = useState(null);
  const [bundles, setBundles] = useState(BUNDLES);
  const [sizes, setSizes] = useState(SIZES);
  const [songPresets, setSongPresets] = useState(SONG_PRESETS);
  const [reviews, setReviews] = useState(REVIEWS);
  const [faqs, setFaqs] = useState(FAQS);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedBundle, setSelectedBundle] = useState(BUNDLES[0]);
  const [selectedSize, setSelectedSize] = useState(SIZES[2]);
  const [selectedSong, setSelectedSong] = useState(SONG_PRESETS[0]);
  const [customSpotifyUrl, setCustomSpotifyUrl] = useState('');
  const [dedicationName, setDedicationName] = useState('');
  const [dedicationNote, setDedicationNote] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const [secondsLeft, setSecondsLeft] = useState(2 * 3600 + 47 * 60 + 19);
  const [liveViewers, setLiveViewers] = useState(24);
  const [recentOrderIdx, setRecentOrderIdx] = useState(0);
  const [showSocialToast, setShowSocialToast] = useState(true);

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
    const syncRoute = () => {
      const next = parseRoute();
      if (next.view !== 'product') {
        setView(next.view);
        setPublicUserCode(next.code);
      }
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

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
    if (window.location.pathname !== '/' || window.location.hash) {
      window.history.replaceState(null, '', '/');
    }
    setPublicUserCode('');
    setView('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToAccount = () => {
    window.history.replaceState(null, '', '/#account');
    setView('account');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToPublicUser = (code) => {
    window.history.replaceState(null, '', `/u/${code}`);
    setPublicUserCode(code);
    setView('user_view');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToPortal = () => {
    window.history.replaceState(null, '', '/#portal');
    setView('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToAdmin = () => {
    window.history.replaceState(null, '', '/#admin');
    setView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToConfigurator = () => {
    document.getElementById('buy-configurator')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (view === 'user_view' && publicUserCode) {
    return (
      <PublicUserView
        userCode={publicUserCode}
        onGoToStore={goToProduct}
        onGoToAccount={goToAccount}
      />
    );
  }

  if (view === 'account') {
    return (
      <UserDashboard
        onBackToStore={goToProduct}
        onOpenPublicView={goToPublicUser}
      />
    );
  }

  if (view === 'portal') {
    return <NfcScannerPortal songs={songPresets} onBackToStore={goToProduct} />;
  }

  if (view === 'admin') {
    return <AdminPanel onExitAdmin={goToProduct} onDataMutated={loadStorefront} />;
  }

  const offerPriceDisplay = storeSettings?.offer_price ?? PRODUCT.offerPrice;
  const realPriceDisplay = storeSettings?.real_price ?? PRODUCT.realPrice;
  const currentRecent = RECENT_ORDERS[recentOrderIdx];

  const moodCards = [
    {
      songId: 'kanimaa',
      label: 'Couple Vibe',
      bg: 'bg-[#D9C7F5]',
      img: '/images/tee-back.png',
      tag: 'Kanimaa',
    },
    {
      songId: 'manasilaayo',
      label: 'Squad Vibe',
      bg: 'bg-[#F896C8]',
      img: '/images/tee-front.png',
      tag: 'Manasilaayo',
    },
    {
      songId: 'nee-kavithaigala',
      label: 'Love Mood',
      bg: 'bg-[#D2F836]',
      img: '/images/tee-back.png',
      tag: 'Nee Kavithaigala',
    },
  ];

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#FAF6F0] text-[#141218] luxury-grain pb-36 md:pb-0">
      {/* 1. AFTERGLOW-STYLE DEEP VIOLET ANNOUNCEMENT BAR */}
      <div className="bg-[#5E33B8] text-white py-2 overflow-hidden">
        <div className="animate-marquee flex items-center gap-8 text-[11px] sm:text-xs font-medium tracking-wide whitespace-nowrap">
          {[...Array(2)].map((_, loopIdx) => (
            <div key={loopIdx} className="flex items-center gap-8">
              <span>FREE SHIPPING ACROSS INDIA</span>
              <span className="text-[#D2F836]">✦</span>
              <span>OFFER PRICE ₹{offerPriceDisplay} (REAL PRICE ₹{realPriceDisplay})</span>
              <span className="text-[#D2F836]">✦</span>
              <span>50% UPI + 50% CASH ON DELIVERY</span>
              <span className="text-[#D2F836]">✦</span>
              <span>240 GSM SPOTIFY SMARTWEAR</span>
              <span className="text-[#D2F836]">✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. CLEAN CREAM EDITORIAL HEADER */}
      <header className="sticky top-0 z-40 bg-[#FAF6F0]/92 backdrop-blur-md border-b border-[#141218]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-4">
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
            <nav className="hidden md:flex items-center gap-8 font-sans font-medium text-sm text-[#141218]/75">
              <a href="#buy-configurator" className="hover:text-[#5E33B8] transition-colors">
                Shop Drop
              </a>
              <a href="#vibe-moods" className="hover:text-[#5E33B8] transition-colors">
                Tamil Vibes
              </a>
              <a href="#how-it-works" className="hover:text-[#5E33B8] transition-colors">
                How It Plays
              </a>
              <a href="#reviews" className="hover:text-[#5E33B8] transition-colors">
                Reviews
              </a>
              <button
                type="button"
                onClick={goToPortal}
                className="hover:text-[#5E33B8] transition-colors cursor-pointer"
              >
                Song Portal
              </button>
            </nav>
          ) : (
            <span className="hidden md:inline-block text-sm font-medium text-[#141218]/65">
              Secure Checkout
            </span>
          )}

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={goToAccount}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#141218]/20 bg-white hover:border-[#5E33B8] px-3 sm:px-3.5 py-2 text-xs font-semibold transition cursor-pointer"
              aria-label="My Tee Account"
            >
              <User className="w-4 h-4 text-[#5E33B8]" />
              <span className="hidden sm:inline">My Tee</span>
            </button>
            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#141218]/20 bg-white hover:border-[#5E33B8] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Bag ({selectedBundle.qty})</span>
            </button>
            {view === 'product' && (
              <button
                type="button"
                onClick={goToCheckout}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#141218] hover:bg-[#5E33B8] text-white px-4 sm:px-5 py-2 sm:py-2.5 font-sans font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                <span>Buy Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ROUTE SWITCHER */}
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
          {/* 3. AFTERGLOW-INSPIRED FULL-WIDTH LAVENDER / VIOLET HERO BANNER */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7">
            <div className="relative rounded-[28px] sm:rounded-[36px] overflow-hidden bg-gradient-to-br from-[#F0E8FA] via-[#DCC9F6] to-[#9E6EEB] p-6 sm:p-10 lg:p-12 lux-card">
              {/* Custom Retro Graphics (Asterisk + Acid Lime Drop Sticker) */}
              <div className="absolute top-6 left-[42%] opacity-85 pointer-events-none hidden sm:block animate-float">
                <AfterglowAsterisk color="#F451A4" className="w-20 h-20" />
              </div>
              <div className="absolute -bottom-6 right-6 opacity-45 pointer-events-none hidden lg:block">
                <AfterglowAsterisk color="#F451A4" className="w-28 h-28" />
              </div>

              <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
                {/* Left Editorial Title Block */}
                <div className="lg:col-span-6 space-y-5 text-[#141218]">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/75 backdrop-blur-sm px-3.5 py-1.5 text-xs font-semibold text-[#5E33B8]">
                    <span className="w-2 h-2 rounded-full bg-[#1DB954] animate-ping" />
                    <span>240 GSM Smartwear • {liveViewers} viewing now</span>
                  </div>

                  <h1 className="font-sans font-extrabold uppercase tracking-tight leading-[0.92] text-[2.45rem] sm:text-5xl lg:text-6xl">
                    WEAR WHAT
                    <br />
                    PLAYS
                    <br />
                    <span className="font-serif italic font-semibold lowercase text-[2.95rem] sm:text-6xl lg:text-7xl text-[#5E33B8] tracking-normal">
                      your song.
                    </span>
                  </h1>

                  <p className="text-sm sm:text-base text-[#141218]/80 max-w-md leading-relaxed">
                    Soft 240 GSM oversized cotton tee. Tap any phone on the tee to play your Spotify song with your favorite people.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={scrollToConfigurator}
                      className="inline-flex items-center gap-2 rounded-full bg-[#141218] hover:bg-[#5E33B8] text-white font-sans font-semibold text-sm px-6 py-3.5 transition-colors cursor-pointer"
                    >
                      <span>Shop the drop — ₹{offerPriceDisplay}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goToCheckout}
                      className="inline-flex items-center gap-2 rounded-full bg-[#D2F836] hover:bg-white text-[#141218] font-sans font-bold text-sm px-5 py-3.5 transition-colors cursor-pointer"
                    >
                      <span>Pay ₹{formattedAdvance} (50% COD)</span>
                    </button>
                  </div>
                </div>

                {/* Right Lookbook Cutout Pair */}
                <div className="lg:col-span-6 relative">
                  <div className="absolute -top-3 right-1 sm:right-3 z-20">
                    <NewDropCircularSticker
                      top="OFFER"
                      price={`₹${offerPriceDisplay}`}
                      bottom={`WAS ₹${realPriceDisplay}`}
                      className="w-20 h-20 sm:w-24 sm:h-24"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:gap-4 items-end">
                    <div className="rounded-2xl overflow-hidden bg-white/40 backdrop-blur-sm border border-white/60 shadow-lg aspect-[3/3.9]">
                      <img
                        src="/images/tee-back.png"
                        alt="Loomx Spotify Smart Tee Back View"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="rounded-2xl overflow-hidden bg-white/40 backdrop-blur-sm border border-white/60 shadow-lg aspect-[3/3.9] translate-y-2 sm:translate-y-4">
                      <img
                        src="/images/tee-front.png"
                        alt="Loomx Spotify Smart Tee Fit View"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4. 3-COLUMN MINIMALIST ICON TRUST BAR (LIKE AFTERGLOW) */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 border-y border-[#141218]/12 divide-y sm:divide-y-0 sm:divide-x divide-[#141218]/12 py-5 bg-[#FAF6F0]">
              <div className="flex items-center justify-center gap-3 py-3 sm:py-1 px-4">
                <Truck className="w-5 h-5 text-[#5E33B8] shrink-0" />
                <div className="text-left">
                  <p className="text-xs font-bold uppercase tracking-wide">Free Shipping</p>
                  <p className="text-xs text-[#141218]/65">Fast Pan-India Delivery</p>
                </div>
              </div>
              <div className="flex items-center justify-center gap-3 py-3 sm:py-1 px-4">
                <RefreshCw className="w-5 h-5 text-[#5E33B8] shrink-0" />
                <div className="text-left">
                  <p className="text-xs font-bold uppercase tracking-wide">50% Cash on Delivery</p>
                  <p className="text-xs text-[#141218]/65">Pay half now, half at door</p>
                </div>
              </div>
              <div className="flex items-center justify-center gap-3 py-3 sm:py-1 px-4">
                <ShieldCheck className="w-5 h-5 text-[#5E33B8] shrink-0" />
                <div className="text-left">
                  <p className="text-xs font-bold uppercase tracking-wide">240 GSM Quality</p>
                  <p className="text-xs text-[#141218]/65">Soft heavyweight cotton</p>
                </div>
              </div>
            </div>
          </section>

          {/* 5. "FRESH DROP." + INTERACTIVE SINGLE-PRODUCT CONFIGURATOR */}
          <section
            id="buy-configurator"
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
          >
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* LEFT: AFTERGLOW "FRESH DROP." + TWIN PASTEL-FRAMED TEE CARDS */}
              <div className="lg:col-span-6 space-y-6 min-w-0 w-full">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#5E33B8]">
                      Limited Drop • {hrs}h {mins}m {secs}s Left
                    </p>
                    <h2 className="font-sans text-3xl sm:text-4xl font-extrabold uppercase tracking-tight leading-none mt-1">
                      FRESH{' '}
                      <span className="font-serif italic font-normal lowercase text-4xl sm:text-5xl text-[#5E33B8]">
                        arrivals.
                      </span>
                    </h2>
                  </div>
                </div>

                {/* Twin Pastel Product Cards (Lilac + Acid Lime like Afterglow!) */}
                <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
                  {PRODUCT.images.map((img, idx) => {
                    const isSelected = activeImageIdx === idx;
                    const pastelBg = idx === 0 ? 'bg-[#D9C7F5]' : 'bg-[#D2F836]';
                    return (
                      <div
                        key={img.id}
                        onClick={() => setActiveImageIdx(idx)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => e.key === 'Enter' && setActiveImageIdx(idx)}
                        className="group cursor-pointer space-y-2.5"
                      >
                        <div
                          className={`relative rounded-2xl overflow-hidden p-2.5 sm:p-3 transition-all ${pastelBg} ${
                            isSelected ? 'ring-2 ring-[#141218] shadow-md' : 'opacity-90 hover:opacity-100'
                          }`}
                        >
                          <div className="rounded-xl overflow-hidden aspect-[3/3.6] bg-[#FAF6F0]">
                            <img
                              src={img.src}
                              alt={img.caption}
                              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-1 px-0.5">
                          <div className="min-w-0">
                            <p className="font-sans font-bold text-xs sm:text-sm truncate">
                              {img.label}
                            </p>
                            <div className="flex items-baseline gap-1.5">
                              <span className="font-bold text-xs sm:text-sm text-[#5E33B8]">
                                ₹{offerPriceDisplay}
                              </span>
                              <span className="text-[11px] line-through text-[#141218]/45">
                                ₹{realPriceDisplay}
                              </span>
                            </div>
                          </div>
                          <Heart
                            className={`w-4 h-4 shrink-0 ${
                              isSelected ? 'fill-[#F451A4] text-[#F451A4]' : 'text-[#141218]/45'
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Quick Audio Wave Card */}
                <div className="rounded-2xl border border-[#141218]/10 bg-white p-4 flex items-center justify-between gap-3 lux-card">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#5E33B8]">Selected Song</p>
                    <p className="font-serif italic text-lg truncate">
                      {selectedSong.id === 'custom-link' ? 'Your Custom Song' : selectedSong.title}
                    </p>
                  </div>
                  <SoundWaveBars active count={14} color="#5E33B8" />
                </div>
              </div>

              {/* RIGHT: CLEAN BUYING CONFIGURATOR */}
              <div className="lg:col-span-6 min-w-0 w-full">
                <div className="rounded-3xl border border-[#141218]/10 bg-white p-5 sm:p-8 lux-card space-y-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#5E33B8]">Loomx® Smartwear</span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold">
                        <Star className="w-3.5 h-3.5 fill-[#D2F836] text-[#141218]" />
                        {PRODUCT.rating} ({PRODUCT.reviewCount})
                      </span>
                    </div>
                    <h3 className="font-serif text-3xl sm:text-4xl font-semibold mt-1">
                      {storeSettings?.product_name || PRODUCT.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#141218]/65 mt-1">
                      {storeSettings?.fabric || PRODUCT.fabric}
                    </p>
                  </div>

                  {/* Price Split Callout */}
                  <div className="rounded-2xl bg-[#EFE7FA] p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <span className="font-sans text-3xl sm:text-4xl font-extrabold text-[#141218]">
                        ₹{selectedBundle.price}
                      </span>
                      <span className="text-base line-through text-[#141218]/45">
                        ₹{selectedBundle.compareAt}
                      </span>
                      <span className="rounded-full bg-[#D2F836] px-2.5 py-0.5 text-xs font-bold text-[#141218]">
                        {selectedBundle.saveText}
                      </span>
                    </div>
                    <div className="w-full sm:w-auto text-xs sm:text-sm text-[#141218] bg-white rounded-xl px-3 py-1.5 font-medium">
                      Pay <strong>₹{formattedAdvance}</strong> now (UPI) • Rest COD
                    </div>
                  </div>

                  {/* 1. Pack Selector */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-semibold flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-[#5E33B8]" />
                        Choose Pack
                      </label>
                      <span className="text-xs text-[#141218]/60">Most couples buy 2 Tees</span>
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
                                ? 'border-[#5E33B8] bg-[#FAF6F0] shadow-xs'
                                : 'border-[#141218]/12 bg-white hover:border-[#5E33B8]/50'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                  active
                                    ? 'bg-[#5E33B8] border-[#5E33B8]'
                                    : 'border-[#141218]/35 bg-white'
                                }`}
                              >
                                {active && <Check className="w-2.5 h-2.5 text-white" />}
                              </div>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-sans font-semibold text-sm">
                                    {bundle.name}
                                  </span>
                                  <span className="rounded-full bg-[#EFE7FA] text-[#5E33B8] px-2 py-0.5 text-[11px] font-semibold">
                                    {bundle.badge}
                                  </span>
                                </div>
                                <p className="text-xs text-[#141218]/60 truncate mt-0.5">
                                  {bundle.tagline}
                                </p>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="block font-sans font-bold text-sm sm:text-base">
                                ₹{bundle.price}
                              </span>
                              <span className="block text-xs line-through text-[#141218]/40">
                                ₹{bundle.compareAt}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Clean Size Selector (No Chest Numbers) */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-sm font-semibold flex items-center gap-1.5">
                        <Shirt className="w-4 h-4 text-[#5E33B8]" />
                        Select Size
                      </label>
                      <span className="text-xs text-[#E11D48] font-medium flex items-center gap-1">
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
                                ? 'border-[#5E33B8] bg-[#5E33B8] text-white'
                                : 'border-[#141218]/15 bg-white text-[#141218] hover:border-[#5E33B8]'
                            }`}
                          >
                            {sz.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Trending Tamil Songs + Personalization */}
                  <div className="rounded-2xl border border-[#141218]/12 bg-[#FAF6F0] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label className="font-sans font-semibold text-sm flex items-center gap-1.5">
                        <Heart className="w-4 h-4 text-[#F451A4] fill-[#F451A4]" />
                        Pick Trending Song &amp; Favorite Person
                      </label>
                      <span className="text-xs font-semibold text-[#5E33B8]">Free Sync</span>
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
                                ? 'border-[#5E33B8] bg-white shadow-xs'
                                : 'border-[#141218]/10 bg-white/70 hover:border-[#5E33B8]/50'
                            }`}
                          >
                            <p className="text-[11px] font-semibold text-[#5E33B8] mb-0.5">
                              {song.mood}
                            </p>
                            <p className="font-sans font-semibold text-xs truncate">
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
                        className="w-full rounded-xl border border-[#141218]/15 bg-white px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#5E33B8]"
                      />
                      <input
                        type="url"
                        value={customSpotifyUrl}
                        onChange={(e) => setCustomSpotifyUrl(e.target.value)}
                        placeholder="Spotify Song Link (optional)"
                        className="w-full rounded-xl border border-[#141218]/15 bg-white px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#5E33B8]"
                      />
                    </div>
                    <input
                      type="text"
                      value={dedicationNote}
                      onChange={(e) => setDedicationNote(e.target.value)}
                      placeholder={selectedSong.dedicationPlaceholder}
                      className="w-full rounded-xl border border-[#141218]/15 bg-white px-3 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#5E33B8]"
                    />
                  </div>

                  {/* Primary Inline Buy Buttons (Always Accessible) */}
                  <div className="grid sm:grid-cols-12 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsBagOpen(true)}
                      className="sm:col-span-5 rounded-full border border-[#141218] bg-white hover:bg-[#FAF6F0] py-3.5 px-4 font-sans font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Add to Bag
                    </button>
                    <button
                      type="button"
                      onClick={goToCheckout}
                      className="sm:col-span-7 rounded-full bg-[#141218] hover:bg-[#5E33B8] text-white py-3.5 px-5 font-sans font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>Buy Now — Pay ₹{formattedAdvance}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 6. AFTERGLOW-STYLE "Find your vibe." 3-CARD TAMIL MOOD STRIP */}
          <section id="vibe-moods" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5E33B8]">
                Shop By Song Mood
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-semibold mt-1">
                Find your <span className="italic font-normal text-[#5E33B8]">vibe.</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
              {moodCards.map((card) => (
                <button
                  key={card.songId}
                  type="button"
                  onClick={() => {
                    const matched = songPresets.find((s) => s.id === card.songId);
                    if (matched) setSelectedSong(matched);
                    scrollToConfigurator();
                  }}
                  className={`group relative rounded-3xl overflow-hidden ${card.bg} p-4 text-left transition-transform hover:-translate-y-1 cursor-pointer shadow-sm`}
                >
                  <div className="rounded-2xl overflow-hidden aspect-[4/4.2] bg-white/30">
                    <img
                      src={card.img}
                      alt={card.label}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#141218] shadow-xs">
                      <span>{card.tag}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs font-semibold text-[#141218]/75">{card.label}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* 7. AFTERGLOW-STYLE DEEP VIOLET PROMO BANNER WITH ACID SQUIGGLE */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="relative rounded-[28px] sm:rounded-[36px] overflow-hidden bg-gradient-to-r from-[#4E259E] via-[#6737C4] to-[#8E56EB] text-white p-6 sm:p-10 lg:p-12 lux-card">
              <div className="grid lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-2 hidden lg:flex justify-center">
                  <AcidSquiggleRibbon color="#D2F836" className="w-36 h-28" />
                </div>
                <div className="lg:col-span-6 space-y-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D2F836] text-[#141218] px-3 py-1 text-xs font-bold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    Limited Offer • ₹{offerPriceDisplay}
                  </span>
                  <h2 className="font-sans text-2xl sm:text-4xl font-extrabold uppercase tracking-tight leading-tight">
                    PAY HALF NOW.{' '}
                    <span className="font-serif italic font-normal lowercase text-3xl sm:text-5xl text-[#D2F836]">
                      Rest at your door.
                    </span>
                  </h2>
                  <p className="text-sm text-white/80 max-w-md">
                    Order today by paying 50% via UPI and pay the remaining 50% in cash when your tee arrives.
                  </p>
                  <button
                    type="button"
                    onClick={goToCheckout}
                    className="inline-flex items-center gap-2 rounded-full bg-[#141218] hover:bg-[#D2F836] text-white hover:text-[#141218] font-sans font-semibold text-sm px-6 py-3.5 transition-colors cursor-pointer"
                  >
                    <span>Buy Now — ₹{formattedAdvance}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="lg:col-span-4">
                  <div className="rounded-2xl overflow-hidden border border-white/25 aspect-[4/3.6] bg-white/10">
                    <img
                      src="/images/tee-back.png"
                      alt="Loomx Spotify Smart Tee"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 8. INTERACTIVE TAP-TO-PLAY DEMO */}
          <TapToPlaySimulator selectedSong={selectedSong} dedicationName={dedicationName} />

          {/* 9. BUYER REVIEWS */}
          <section id="reviews" className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#5E33B8]">
                  Buyer Reviews
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold mt-1">
                  Loved by couples &amp; friends.
                </h2>
              </div>
              <p className="text-sm font-semibold">4.9 / 5.0 Rating</p>
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              {reviews.map((rev) => (
                <div
                  key={rev.name}
                  className="rounded-3xl border border-[#141218]/10 bg-white p-6 lux-card flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-0.5">
                        {[...Array(rev.rating)].map((_, idx) => (
                          <Star key={idx} className="w-3.5 h-3.5 fill-[#5E33B8] text-[#5E33B8]" />
                        ))}
                      </div>
                      <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#EFE7FA] text-[#5E33B8]">
                        {rev.tag}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#141218]/80">
                      &ldquo;{rev.quote}&rdquo;
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#141218]/10 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-sans font-semibold text-sm">{rev.name}</p>
                      <p className="text-xs text-[#141218]/55">{rev.city}</p>
                    </div>
                    <span className="text-xs font-semibold text-[#141218] bg-[#D2F836] px-2.5 py-1 rounded-full truncate max-w-[160px]">
                      {rev.track}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 10. COMMON QUESTIONS */}
          <section id="faq" className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5E33B8]">
                Help &amp; Care
              </span>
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
                    className="rounded-2xl border border-[#141218]/12 bg-white overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-sans font-semibold text-sm sm:text-base cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180 text-[#5E33B8]' : 'text-[#141218]/50'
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
                          <div className="px-5 pb-4 text-sm text-[#141218]/75 leading-relaxed border-t border-[#141218]/8 pt-3">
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

      {/* AFTERGLOW-STYLE DEEP ROYAL VIOLET FOOTER (EXTRA BOTTOM SPACE FOR NETLIFY WATERMARK) */}
      <footer className="bg-[#5E33B8] text-white pt-12 pb-20 md:pb-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-white/20">
          <div className="space-y-3">
            <img src="/images/logo-white.png" alt="Loomx" className="h-9 sm:h-11 w-auto object-contain" />
            <p className="font-serif italic text-xl text-[#D2F836]">
              Wear your song. Share it with your favorite people.
            </p>
            <p className="text-xs sm:text-sm text-white/80">
              www.loomx.in • Express Pan-India Delivery • 50% UPI + 50% Cash on Delivery
            </p>
          </div>
          {view === 'product' && (
            <button
              type="button"
              onClick={goToCheckout}
              className="rounded-full bg-[#D2F836] hover:bg-white text-[#141218] font-sans font-bold text-sm px-6 py-3.5 transition-colors cursor-pointer"
            >
              Buy Now — ₹{selectedBundle.price}
            </button>
          )}
        </div>
        <div className="max-w-7xl mx-auto pt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-white/75">
          <span>© {new Date().getFullYear()} Loomx® Smartwear. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={goToAccount}
              className="underline hover:text-[#D2F836] transition-colors cursor-pointer"
            >
              User Login / Register
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={goToPortal}
              className="underline hover:text-[#D2F836] transition-colors cursor-pointer"
            >
              Song Scanner Portal
            </button>
            <span>•</span>
            <span>50% Advance UPI + 50% Cash on Delivery</span>
            <button
              type="button"
              onClick={goToAdmin}
              title="Admin Access"
              aria-label="Admin Access"
              className="text-white/40 hover:text-[#D2F836] transition-colors cursor-pointer"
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
              className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#FAF6F0] text-[#141218] shadow-2xl flex flex-col justify-between p-6 border-l border-[#141218]/10"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-[#141218]/10 pb-4">
                  <div>
                    <p className="text-xs text-[#5E33B8] font-semibold">Loomx®</p>
                    <h2 className="font-serif text-2xl font-semibold">Your Shopping Bag</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsBagOpen(false)}
                    className="w-9 h-9 rounded-full border border-[#141218]/15 flex items-center justify-center hover:bg-white cursor-pointer"
                    aria-label="Close bag"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="rounded-2xl border border-[#141218]/10 bg-white p-4 flex gap-3.5 items-center">
                  <img
                    src="/images/tee-back.png"
                    alt="Loomx Smart Tee"
                    className="w-16 h-20 rounded-xl object-cover object-top shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-sans font-semibold text-sm truncate">{selectedBundle.name}</p>
                    <p className="text-xs text-[#141218]/60 mt-0.5">
                      {selectedBundle.qty}x Smart Tee • Size {selectedSize.label}
                    </p>
                    <p className="text-xs font-semibold text-[#5E33B8] bg-[#EFE7FA] inline-block px-2 py-0.5 rounded mt-1.5 truncate max-w-full">
                      ♫ {selectedSong.id === 'custom-link' ? 'Custom Song' : selectedSong.title}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-sans font-bold text-base">₹{selectedBundle.price}</p>
                    <p className="text-xs line-through text-[#141218]/40">
                      ₹{selectedBundle.compareAt}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#141218]/10 bg-white p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#141218]/65">50% Advance Now (UPI)</span>
                    <span className="font-semibold text-[#5E33B8]">₹{formattedAdvance}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#141218]/65">50% Cash on Delivery</span>
                    <span className="font-semibold">₹{formattedCod}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#141218]/10">
                    <span className="text-[#141218]/65">Pan-India Shipping</span>
                    <span className="text-[#15803D] font-semibold">Free</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#141218]/10">
                <button
                  type="button"
                  onClick={goToCheckout}
                  className="w-full rounded-full bg-[#141218] hover:bg-[#5E33B8] text-white py-4 px-6 font-sans font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <p className="text-center text-xs text-[#141218]/55">
                  Next: Delivery Address → 50% UPI Payment
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* SUBTLE DESKTOP SOCIAL PROOF TOAST */}
      <AnimatePresence>
        {view === 'product' && showSocialToast && (
          <motion.div
            key={recentOrderIdx}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            className="hidden md:flex fixed bottom-5 left-5 z-30 max-w-xs items-center gap-3 rounded-2xl border border-[#141218]/12 bg-white/95 backdrop-blur-md p-3 lux-card"
          >
            <img
              src="/images/tee-front.png"
              alt="Recent order"
              className="w-10 h-10 rounded-xl object-cover object-top shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="font-sans font-semibold text-xs truncate">
                {currentRecent.name} • {currentRecent.city}
              </p>
              <p className="text-xs text-[#141218]/65 truncate">{currentRecent.pack}</p>
              <p className="text-[11px] font-semibold text-[#5E33B8] truncate mt-0.5">
                ♫ {currentRecent.song} • {currentRecent.ago}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSocialToast(false)}
              aria-label="Dismiss notification"
              className="text-[#141218]/40 hover:text-[#141218] p-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ELEVATED FLOATING MOBILE BUY BAR (LIFTED ABOVE NETLIFY BOTTOM WATERMARK/BAR) */}
      {view === 'product' && (
        <div
          className="md:hidden fixed inset-x-3 z-[9999] rounded-full border border-[#5E33B8]/25 bg-[#141218] text-white px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_14px_34px_rgba(20,18,24,0.34)]"
          style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 56px)' }}
        >
          <div className="min-w-0 pl-1">
            <div className="flex items-baseline gap-2">
              <span className="font-sans font-bold text-base text-white">
                ₹{selectedBundle.price}
              </span>
              <span className="text-xs line-through text-white/45">
                ₹{selectedBundle.compareAt}
              </span>
            </div>
            <p className="text-[11px] font-medium text-[#D2F836] truncate">
              Pay ₹{formattedAdvance} now • Rest COD
            </p>
          </div>
          <button
            type="button"
            onClick={goToCheckout}
            className="shrink-0 rounded-full bg-[#D2F836] active:bg-white text-[#141218] font-sans font-bold text-xs sm:text-sm px-5 py-3 min-h-[44px] flex items-center gap-1.5 cursor-pointer"
          >
            <span>Buy Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
