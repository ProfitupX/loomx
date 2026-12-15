import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Lock,
  Menu,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import {
  BUNDLES,
  SIZES,
  SONG_PRESETS,
  RECENT_ORDERS,
  REVIEWS,
  FAQS,
} from './data/productData';
import { fetchStorefrontData } from './lib/loomxApi';
import ShopPage from './components/ShopPage';
import CheckoutWorkflow from './components/CheckoutWorkflow';
import AdminPanel from './components/AdminPanel';
import NfcScannerPortal from './components/NfcScannerPortal';
import UserDashboard from './components/UserDashboard';
import PublicUserView from './components/PublicUserView';

function parseRoute() {
  if (typeof window === 'undefined') return { view: 'shop', code: '' };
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
  return { view: 'shop', code: '' };
}

export default function App() {
  const initialRoute = parseRoute();
  const [view, setView] = useState(initialRoute.view);
  const [publicUserCode, setPublicUserCode] = useState(initialRoute.code);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [infoModal, setInfoModal] = useState(null); // null | 'contact' | 'privacy' | 'terms'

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
      setView(next.view);
      setPublicUserCode(next.code);
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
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

  const formattedAdvance = Number.isInteger(selectedBundle.advance)
    ? `${selectedBundle.advance}`
    : selectedBundle.advance.toFixed(2);
  const formattedCod = Number.isInteger(selectedBundle.cod)
    ? `${selectedBundle.cod}`
    : selectedBundle.cod.toFixed(2);

  const navigateTo = (targetView, hashOrPath = '/') => {
    setIsBagOpen(false);
    setMobileMenuOpen(false);
    if (window.location.pathname + window.location.hash !== hashOrPath) {
      window.history.pushState(null, '', hashOrPath);
    }
    setPublicUserCode('');
    setView(targetView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToShop = () => navigateTo('shop', '/');
  const goToCheckout = () => {
    setIsBagOpen(false);
    setMobileMenuOpen(false);
    setView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const goToAccount = () => navigateTo('account', '/#account');
  const goToPortal = () => navigateTo('portal', '/#portal');
  const goToAdmin = () => navigateTo('admin', '/#admin');
  const goToPublicUser = (code) => {
    window.history.pushState(null, '', `/u/${code}`);
    setPublicUserCode(code);
    setView('user_view');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToSection = (sectionId) => {
    setMobileMenuOpen(false);
    if (view !== 'shop') {
      goToShop();
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (view === 'user_view' && publicUserCode) {
    return (
      <PublicUserView
        userCode={publicUserCode}
        onGoToStore={goToShop}
        onGoToAccount={goToAccount}
      />
    );
  }

  if (view === 'account') {
    return <UserDashboard onBackToStore={goToShop} onOpenPublicView={goToPublicUser} />;
  }

  if (view === 'portal') {
    return <NfcScannerPortal songs={songPresets} onBackToStore={goToShop} />;
  }

  if (view === 'admin') {
    return <AdminPanel onExitAdmin={goToShop} onDataMutated={loadStorefront} />;
  }

  const currentRecent = RECENT_ORDERS[recentOrderIdx];

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#141218] luxury-grain selection:bg-[#D2F836] selection:text-[#141218]">
      {/* 1. ROYAL VIOLET BRAND MARQUEE */}
      <div className="bg-[#5E33B8] text-white overflow-hidden py-2 border-b border-[#141218]/10">
        <div className="animate-marquee text-xs font-medium tracking-wide whitespace-nowrap">
          {[...Array(6)].map((_, idx) => (
            <span key={idx} className="mx-6 inline-flex items-center gap-4">
              <span>LOOMX // EDITION 01: PERSONA</span>
              <span className="text-[#D2F836]">✦</span>
              <span>WEAR • CONNECT • EXPRESS.</span>
              <span className="text-[#D2F836]">✦</span>
              <span>40% OFF FOR 1st 10 CUSTOMERS: ₹599</span>
              <span className="text-[#D2F836]">✦</span>
              <span>₹299 ADVANCE + ₹300 CASH ON DELIVERY</span>
            </span>
          ))}
        </div>
      </div>

      {/* 2. FOCUSED EDITION 01 HEADER */}
      <header className="sticky top-0 z-40 bg-[#FAF6F0]/92 backdrop-blur-md border-b border-[#141218]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden w-9 h-9 rounded-full border border-[#141218]/15 bg-white flex items-center justify-center cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goToShop}
              className="flex items-center gap-2 cursor-pointer py-1"
              aria-label="LOOMX Edition 01 Persona Home"
            >
              <img
                src="/images/logo-dark.png"
                alt="LOOMX"
                className="h-8 sm:h-9 w-auto object-contain"
              />
            </button>
          </div>

          {view !== 'checkout' ? (
            <nav className="hidden md:flex items-center gap-2 font-sans font-semibold text-sm">
              <button
                type="button"
                onClick={() => jumpToSection('buy-configurator')}
                className="rounded-full px-4 py-1.5 bg-[#EFE7FA] text-[#5E33B8] cursor-pointer"
              >
                Edition 01: Persona
              </button>
              <button
                type="button"
                onClick={() => jumpToSection('how-it-works')}
                className="rounded-full px-4 py-1.5 text-[#141218]/75 hover:text-[#5E33B8] transition cursor-pointer"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => jumpToSection('reviews')}
                className="rounded-full px-4 py-1.5 text-[#141218]/75 hover:text-[#5E33B8] transition cursor-pointer"
              >
                Reviews
              </button>
              <button
                type="button"
                onClick={() => jumpToSection('faq')}
                className="rounded-full px-4 py-1.5 text-[#141218]/75 hover:text-[#5E33B8] transition cursor-pointer"
              >
                FAQ
              </button>
              <button
                type="button"
                onClick={goToPortal}
                className="rounded-full px-4 py-1.5 text-[#141218]/75 hover:text-[#5E33B8] transition cursor-pointer"
              >
                Connect Portal
              </button>
            </nav>
          ) : (
            <span className="hidden md:inline-block text-sm font-medium text-[#141218]/65">
              LOOMX // EDITION 01: PERSONA — Checkout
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
              className="inline-flex items-center gap-2 rounded-full border border-[#141218]/20 bg-white hover:border-[#5E33B8] px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Bag ({selectedBundle.qty})</span>
            </button>
            {view !== 'checkout' && (
              <button
                type="button"
                onClick={goToCheckout}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#141218] hover:bg-[#5E33B8] text-white px-5 py-2.5 font-sans font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                <span>Buy Now — ₹{selectedBundle.price}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT: CHECKOUT OR EDITION 01 SHOP DROP */}
      {view === 'checkout' ? (
        <CheckoutWorkflow
          settings={storeSettings}
          selectedBundle={selectedBundle}
          selectedSize={selectedSize}
          selectedSong={selectedSong}
          customSpotifyUrl={customSpotifyUrl}
          dedicationName=""
          dedicationNote=""
          onBackToProduct={goToShop}
          onOrderCreated={loadStorefront}
        />
      ) : (
        <ShopPage
          storeSettings={storeSettings}
          bundles={bundles}
          sizes={sizes}
          reviews={reviews}
          faqs={faqs}
          activeImageIdx={activeImageIdx}
          setActiveImageIdx={setActiveImageIdx}
          selectedBundle={selectedBundle}
          setSelectedBundle={setSelectedBundle}
          selectedSize={selectedSize}
          setSelectedSize={setSelectedSize}
          customSpotifyUrl={customSpotifyUrl}
          setCustomSpotifyUrl={setCustomSpotifyUrl}
          liveViewers={liveViewers}
          formattedAdvance={formattedAdvance}
          onOpenBag={() => setIsBagOpen(true)}
          onGoToCheckout={goToCheckout}
        />
      )}

      {/* EDITION 01 FOOTER */}
      <footer className="bg-[#5E33B8] text-white pt-12 pb-20 md:pb-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-white/20">
          <div className="space-y-2.5">
            <img src="/images/logo-white.png" alt="LOOMX" className="h-9 sm:h-11 w-auto object-contain" />
            <p className="text-xs font-mono tracking-[0.2em] text-[#D2F836] uppercase">
              LOOMX // EDITION 01: PERSONA
            </p>
            <p className="font-serif italic text-2xl text-white">WEAR • CONNECT • EXPRESS.</p>
            <p className="text-xs sm:text-sm text-white/80">
              First 10 Customers: ₹599 (40% OFF ₹999) • ₹299 Advance UPI + ₹300 COD
            </p>
          </div>
          {view !== 'checkout' && (
            <button
              type="button"
              onClick={goToCheckout}
              className="rounded-full bg-[#D2F836] hover:bg-white text-[#141218] font-sans font-bold text-sm px-6 py-3.5 transition-colors cursor-pointer"
            >
              Claim Edition 01 — ₹{selectedBundle.price}
            </button>
          )}
        </div>

        <div className="max-w-7xl mx-auto pt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-white/75">
          <span>© 2026 LOOMX. All Rights Reserved.</span>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <button type="button" onClick={goToAccount} className="hover:text-[#D2F836] cursor-pointer">
              User Login / Register
            </button>
            <span>|</span>
            <button type="button" onClick={goToPortal} className="hover:text-[#D2F836] cursor-pointer">
              Connect Portal
            </button>
            <span>|</span>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-[#D2F836]">
              Instagram
            </a>
            <span>|</span>
            <button type="button" onClick={() => setInfoModal('contact')} className="hover:text-[#D2F836] cursor-pointer">
              Contact
            </button>
            <span>|</span>
            <button type="button" onClick={() => setInfoModal('privacy')} className="hover:text-[#D2F836] cursor-pointer">
              Privacy Policy
            </button>
            <span>|</span>
            <button type="button" onClick={() => setInfoModal('terms')} className="hover:text-[#D2F836] cursor-pointer">
              Terms
            </button>
            <button
              type="button"
              onClick={goToAdmin}
              title="Admin Access"
              aria-label="Admin Access"
              className="text-white/40 hover:text-[#D2F836] transition-colors cursor-pointer ml-1"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>

      {/* MOBILE DRAWER */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed left-0 top-0 bottom-0 z-50 w-72 bg-[#FAF6F0] text-[#141218] p-6 flex flex-col justify-between shadow-2xl"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <img src="/images/logo-dark.png" alt="LOOMX" className="h-7 w-auto" />
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-8 h-8 rounded-full border border-[#141218]/15 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => jumpToSection('buy-configurator')}
                    className="w-full text-left rounded-2xl px-4 py-3 font-sans font-bold text-sm bg-[#EFE7FA] text-[#5E33B8] cursor-pointer"
                  >
                    Edition 01: Persona
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToSection('how-it-works')}
                    className="w-full text-left rounded-2xl px-4 py-3 font-sans font-bold text-sm bg-white cursor-pointer"
                  >
                    How It Works
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToSection('faq')}
                    className="w-full text-left rounded-2xl px-4 py-3 font-sans font-bold text-sm bg-white cursor-pointer"
                  >
                    Common Questions
                  </button>
                  <button
                    type="button"
                    onClick={goToPortal}
                    className="w-full text-left rounded-2xl px-4 py-3 font-sans font-semibold text-sm bg-white cursor-pointer"
                  >
                    Connect Portal
                  </button>
                  <button
                    type="button"
                    onClick={goToAccount}
                    className="w-full text-left rounded-2xl px-4 py-3 font-sans font-semibold text-sm bg-white cursor-pointer"
                  >
                    My Tee Account
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={goToCheckout}
                className="w-full rounded-full bg-[#141218] text-[#D2F836] py-3 text-xs font-extrabold uppercase tracking-wider cursor-pointer"
              >
                Buy Edition 01 — ₹{selectedBundle.price}
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* SLIDE-OVER BAG DRAWER */}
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
              className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-[#FAF6F0] text-[#141218] p-6 flex flex-col justify-between shadow-2xl"
            >
              <div className="space-y-5 overflow-y-auto">
                <div className="flex items-center justify-between border-b border-[#141218]/10 pb-4">
                  <h3 className="font-serif text-2xl font-semibold">Your Bag</h3>
                  <button
                    type="button"
                    onClick={() => setIsBagOpen(false)}
                    className="w-8 h-8 rounded-full border border-[#141218]/15 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="rounded-2xl border border-[#141218]/10 bg-white p-4 flex gap-3.5 items-center">
                  <img
                    src="/images/edition01/relaxed-portrait.png"
                    alt="LOOMX EDITION 01 PERSONA"
                    className="w-16 h-20 rounded-xl object-cover object-top shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-sans font-semibold text-sm truncate">{selectedBundle.name}</p>
                    <p className="text-xs text-[#141218]/60 mt-0.5">
                      {selectedBundle.qty}x EDITION 01: PERSONA • Size {selectedSize.label}
                    </p>
                    <p className="text-xs font-semibold text-[#5E33B8] bg-[#EFE7FA] inline-block px-2 py-0.5 rounded mt-1.5 truncate max-w-full">
                      {customSpotifyUrl?.trim() || 'Tap. Connect. Share. Link'}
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
                    <span className="text-[#141218]/65">Advance Now (UPI)</span>
                    <span className="font-semibold text-[#5E33B8]">₹{formattedAdvance}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#141218]/65">Remaining Cash on Delivery</span>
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
                  Next: Delivery Address → ₹{formattedAdvance} UPI Advance
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* INFO MODALS */}
      {infoModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-[#FAF6F0] text-[#141218] border border-[#141218]/15 p-6 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-bold capitalize">{infoModal}</h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="w-8 h-8 rounded-full border border-[#141218]/15 bg-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {infoModal === 'contact' && (
              <p className="text-xs sm:text-sm text-[#141218]/80 leading-relaxed">
                Reach LOOMX Support at <strong>hello@loomx.in</strong> or DM us on Instagram for Edition 01: Persona order help or bulk creator inquiries.
              </p>
            )}
            {infoModal === 'privacy' && (
              <p className="text-xs sm:text-sm text-[#141218]/80 leading-relaxed">
                LOOMX only stores details you enter during checkout and My Tee account customization so your connected profile works reliably when tapped.
              </p>
            )}
            {infoModal === 'terms' && (
              <p className="text-xs sm:text-sm text-[#141218]/80 leading-relaxed">
                LOOMX // EDITION 01: PERSONA drops ship Pan-India with ₹299 UPI advance verification and ₹300 cash on delivery (for Single Tee launch pricing).
              </p>
            )}
          </div>
        </div>
      )}

      {/* SUBTLE DESKTOP SOCIAL PROOF TOAST */}
      <AnimatePresence>
        {view === 'shop' && showSocialToast && (
          <motion.div
            key={recentOrderIdx}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            className="hidden md:flex fixed bottom-5 left-5 z-30 max-w-xs items-center gap-3 rounded-2xl border border-[#141218]/12 bg-white/95 backdrop-blur-md p-3 lux-card"
          >
            <img
              src="/images/edition01/relaxed-portrait.png"
              alt="Recent order"
              className="w-10 h-10 rounded-xl object-cover object-top shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="font-sans font-semibold text-xs truncate">
                {currentRecent.name} • {currentRecent.city}
              </p>
              <p className="text-xs text-[#141218]/65 truncate">{currentRecent.pack}</p>
              <p className="text-[11px] font-semibold text-[#5E33B8] truncate mt-0.5">
                {currentRecent.song} • {currentRecent.ago}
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

      {/* ELEVATED FLOATING MOBILE BUY BAR */}
      {view === 'shop' && (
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
              Advance ₹{formattedAdvance} • Rest ₹{formattedCod} COD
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
