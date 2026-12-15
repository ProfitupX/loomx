import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Flame,
  Link2,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  Truck,
  Users,
} from 'lucide-react';
import { PRODUCT } from '../data/productData';
import {
  AcidSquiggleRibbon,
  AfterglowAsterisk,
  NewDropCircularSticker,
} from './RetroIllustrations';
import TapToPlaySimulator from './TapToPlaySimulator';

export default function ShopPage({
  storeSettings,
  bundles,
  sizes,
  reviews,
  faqs,
  activeImageIdx,
  setActiveImageIdx,
  selectedBundle,
  setSelectedBundle,
  selectedSize,
  setSelectedSize,
  customSpotifyUrl,
  setCustomSpotifyUrl,
  liveViewers,
  formattedAdvance,
  onOpenBag,
  onGoToCheckout,
}) {
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const offerPriceDisplay = storeSettings?.offer_price ?? PRODUCT.offerPrice;
  const realPriceDisplay = storeSettings?.real_price ?? PRODUCT.realPrice;

  const activePhoto = PRODUCT.images[activeImageIdx] || PRODUCT.images[0];

  const scrollToConfigurator = () => {
    document.getElementById('buy-configurator')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main id="top" className="w-full max-w-full overflow-hidden">
      {/* 1. EDITION 01: PERSONA HERO BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7">
        <div className="relative rounded-[28px] sm:rounded-[36px] overflow-hidden bg-gradient-to-br from-[#F0E8FA] via-[#DCC9F6] to-[#9E6EEB] p-6 sm:p-10 lg:p-12 lux-card">
          <div className="absolute top-6 left-[44%] opacity-80 pointer-events-none hidden sm:block animate-float">
            <AfterglowAsterisk color="#F451A4" className="w-20 h-20" />
          </div>

          <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
            {/* Hero Editorial Copy */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-6 space-y-5 text-[#141218]"
            >
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-[#141218] text-[#D2F836] px-4 py-1.5 text-xs font-extrabold tracking-wider uppercase">
                <span className="w-2 h-2 rounded-full bg-[#D2F836] animate-ping" />
                <span>LOOMX // EDITION 01: PERSONA</span>
              </div>

              <h1 className="font-sans font-extrabold uppercase tracking-tight leading-[0.94] text-[2.35rem] sm:text-5xl lg:text-[3.85rem]">
                WEAR •
                <br />
                CONNECT •
                <br />
                <span className="font-serif italic font-semibold lowercase text-[2.95rem] sm:text-6xl lg:text-[4.4rem] text-[#5E33B8] tracking-normal">
                  express.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[#141218]/80 max-w-md leading-relaxed">
                {PRODUCT.subtitle}
              </p>

              {/* First 10 Customers 40% Off Highlight Pill */}
              <div className="rounded-2xl bg-white/85 backdrop-blur-sm border border-white p-3.5 sm:p-4 max-w-md flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#5E33B8]">
                    First 10 Customers Offer • 40% OFF
                  </p>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="font-sans text-2xl sm:text-3xl font-extrabold text-[#141218]">
                      ₹{offerPriceDisplay}
                    </span>
                    <span className="text-sm line-through text-[#141218]/45">
                      ₹{realPriceDisplay}
                    </span>
                    <span className="text-xs font-bold text-[#15803D]">
                      Pay ₹299 Advance + ₹300 COD
                    </span>
                  </div>
                </div>
                <span className="rounded-full bg-[#D2F836] text-[#141218] px-2.5 py-1 text-[11px] font-extrabold shrink-0">
                  {liveViewers} viewing
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={scrollToConfigurator}
                  className="inline-flex items-center gap-2 rounded-full bg-[#141218] hover:bg-[#5E33B8] text-white font-sans font-bold text-sm px-6 py-3.5 transition-colors cursor-pointer"
                >
                  <span>Claim Edition 01 — ₹{offerPriceDisplay}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onGoToCheckout}
                  className="inline-flex items-center gap-2 rounded-full bg-[#D2F836] hover:bg-white text-[#141218] font-sans font-bold text-sm px-5 py-3.5 transition-colors cursor-pointer"
                >
                  <span>Pay ₹{formattedAdvance} Advance</span>
                </button>
              </div>
            </motion.div>

            {/* Right Real Edition01 Photography Showcase */}
            <div className="lg:col-span-6 relative">
              <div className="absolute -top-3 right-1 sm:right-3 z-20">
                <NewDropCircularSticker
                  top="40% OFF"
                  price={`₹${offerPriceDisplay}`}
                  bottom={`WAS ₹${realPriceDisplay}`}
                  className="w-20 h-20 sm:w-24 sm:h-24"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 items-end">
                <div className="rounded-2xl overflow-hidden bg-white/40 backdrop-blur-sm border border-white/60 shadow-lg aspect-[3/4]">
                  <img
                    src="/images/edition01/relaxed-portrait.png"
                    alt="LOOMX EDITION 01 PERSONA Silhouette"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden bg-white/40 backdrop-blur-sm border border-white/60 shadow-lg aspect-[3/4] translate-y-2 sm:translate-y-4">
                  <img
                    src="/images/edition01/cosmic-back.png"
                    alt="WEAR • CONNECT • EXPRESS Graphic Print"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 3-COLUMN TRUST BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 border-y border-[#141218]/12 divide-y sm:divide-y-0 sm:divide-x divide-[#141218]/12 py-5 bg-[#FAF6F0]">
          <div className="flex items-center justify-center gap-3 py-3 sm:py-1 px-4">
            <Sparkles className="w-5 h-5 text-[#5E33B8] shrink-0" />
            <div className="text-left">
              <p className="text-xs font-bold uppercase tracking-wide">40% Off Launch Drop</p>
              <p className="text-xs text-[#141218]/65">₹599 for 1st 10 customers only</p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-3 py-3 sm:py-1 px-4">
            <ShieldCheck className="w-5 h-5 text-[#5E33B8] shrink-0" />
            <div className="text-left">
              <p className="text-xs font-bold uppercase tracking-wide">₹299 Advance + ₹300 COD</p>
              <p className="text-xs text-[#141218]/65">Pay ₹299 via UPI, rest at delivery</p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-3 py-3 sm:py-1 px-4">
            <Truck className="w-5 h-5 text-[#5E33B8] shrink-0" />
            <div className="text-left">
              <p className="text-xs font-bold uppercase tracking-wide">Free Pan-India Shipping</p>
              <p className="text-xs text-[#141218]/65">iPhone &amp; Android tap-ready</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE PRODUCT CONFIGURATOR */}
      <section
        id="buy-configurator"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
      >
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Real 4-Angle Gallery */}
          <div className="lg:col-span-6 space-y-4 min-w-0 w-full">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#5E33B8]">
                First 10 Customers Offer • Limited Stock
              </p>
              <h2 className="font-sans text-2xl sm:text-4xl font-extrabold uppercase tracking-tight leading-none mt-1">
                EDITION 01:{' '}
                <span className="font-serif italic font-normal lowercase text-3xl sm:text-5xl text-[#5E33B8]">
                  persona.
                </span>
              </h2>
            </div>

            {/* Active Large Lookbook View */}
            <div className="rounded-3xl overflow-hidden border border-[#141218]/10 bg-white p-2.5 sm:p-3 lux-card">
              <div className="rounded-2xl overflow-hidden aspect-[4/4.6] bg-[#FAF6F0]">
                <img
                  src={activePhoto.src}
                  alt={activePhoto.caption}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="px-2 pt-3 pb-1 flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#141218]">{activePhoto.label}</span>
                <span className="text-[#141218]/65">{activePhoto.caption}</span>
              </div>
            </div>

            {/* 4 Original Edition01 Thumbnails */}
            <div className="grid grid-cols-4 gap-2.5">
              {PRODUCT.images.map((img, idx) => {
                const isSelected = activeImageIdx === idx;
                return (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`rounded-2xl overflow-hidden p-1 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#5E33B8] ring-2 ring-[#5E33B8]/35'
                        : 'bg-white border border-[#141218]/12 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="rounded-xl overflow-hidden aspect-[3/3.6]">
                      <img
                        src={img.src}
                        alt={img.label}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Clean Configurator */}
          <div className="lg:col-span-6 min-w-0 w-full">
            <div className="rounded-3xl border border-[#141218]/10 bg-white p-5 sm:p-8 lux-card space-y-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#5E33B8]">
                    {PRODUCT.edition}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold">
                    <Star className="w-3.5 h-3.5 fill-[#D2F836] text-[#141218]" />
                    {PRODUCT.rating} ({PRODUCT.reviewCount})
                  </span>
                </div>
                <h3 className="font-serif text-3xl sm:text-4xl font-semibold mt-1">
                  {PRODUCT.name}
                </h3>
                <p className="text-xs sm:text-sm text-[#141218]/65 mt-1">
                  Connected Digital Identity Tee • Instagram &amp; Link Sharing
                </p>
              </div>

              {/* Price Split Box */}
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
                  Advance <strong>₹{formattedAdvance}</strong> (UPI) • ₹{selectedBundle.cod} COD
                </div>
              </div>

              {/* 1. Choose Pack */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#5E33B8]" />
                    Choose Pack
                  </label>
                  <span className="text-xs text-[#5E33B8] font-semibold">40% Off Launch</span>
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
                              <span className="font-sans font-semibold text-sm">{bundle.name}</span>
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

              {/* 2. Select Size */}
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

              {/* 3. Tap. Connect. Share. Setup — ONLY ONE LINK INPUT */}
              <div className="rounded-2xl border border-[#141218]/12 bg-[#FAF6F0] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="persona-share-link"
                    className="font-sans font-semibold text-sm flex items-center gap-1.5"
                  >
                    <Link2 className="w-4 h-4 text-[#5E33B8]" />
                    Tap. Connect. Share. Setup
                  </label>
                  <span className="text-[11px] font-semibold text-[#5E33B8]">
                    1 Link Only • Optional
                  </span>
                </div>
                <input
                  id="persona-share-link"
                  type="text"
                  value={customSpotifyUrl}
                  onChange={(e) => setCustomSpotifyUrl(e.target.value)}
                  placeholder="Paste Instagram link, @username, Digital ID, or any URL"
                  className="w-full rounded-xl border border-[#141218]/15 bg-white px-3.5 py-3 text-xs sm:text-sm focus:outline-none focus:border-[#5E33B8]"
                />
                <p className="text-[11px] text-[#141218]/60">
                  Leave blank if you want to set it up after delivery in <strong>My Tee</strong>.
                </p>
              </div>

              {/* Primary Buy Actions */}
              <div className="grid sm:grid-cols-12 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onOpenBag}
                  className="sm:col-span-5 rounded-full border border-[#141218] bg-white hover:bg-[#FAF6F0] py-3.5 px-4 font-sans font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Bag
                </button>
                <button
                  type="button"
                  onClick={onGoToCheckout}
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

      {/* 4. REAL EDITION 01 LOOKBOOK GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#5E33B8]">
              Lookbook • Real Drop Shots
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold mt-1">
              WEAR • CONNECT •{' '}
              <span className="italic font-normal text-[#5E33B8]">EXPRESS.</span>
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {PRODUCT.images.map((item, idx) => (
            <div
              key={item.id}
              onClick={() => {
                setActiveImageIdx(idx);
                scrollToConfigurator();
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setActiveImageIdx(idx)}
              className="group rounded-3xl border border-[#141218]/10 bg-white p-2.5 sm:p-3 lux-card cursor-pointer space-y-2"
            >
              <div className="rounded-2xl overflow-hidden aspect-[3/3.8] bg-[#FAF6F0]">
                <img
                  src={item.src}
                  alt={item.caption}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="px-1 pb-1">
                <p className="font-sans font-bold text-xs sm:text-sm truncate">{item.label}</p>
                <p className="text-[11px] text-[#141218]/60 truncate">{item.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. ANIMATED MOTION GRAPHICS — HOW EDITION 01 WORKS */}
      <TapToPlaySimulator shareLink={customSpotifyUrl} />

      {/* 6. LAUNCH OFFER PROMO BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="relative rounded-[28px] sm:rounded-[36px] overflow-hidden bg-gradient-to-r from-[#4E259E] via-[#6737C4] to-[#8E56EB] text-white p-6 sm:p-10 lg:p-12 lux-card">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-2 hidden lg:flex justify-center">
              <AcidSquiggleRibbon color="#D2F836" className="w-36 h-28" />
            </div>
            <div className="lg:col-span-6 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D2F836] text-[#141218] px-3 py-1 text-xs font-bold uppercase tracking-wider">
                <Smartphone className="w-3.5 h-3.5" />
                First 10 Customers • 40% OFF (₹599)
              </span>
              <h2 className="font-sans text-2xl sm:text-4xl font-extrabold uppercase tracking-tight leading-tight">
                PAY ₹299 ADVANCE.{' '}
                <span className="font-serif italic font-normal lowercase text-3xl sm:text-5xl text-[#D2F836]">
                  ₹300 at your door.
                </span>
              </h2>
              <p className="text-sm text-white/80 max-w-md">
                Lock your LOOMX // EDITION 01: PERSONA tee for ₹599 with a ₹299 UPI advance and pay ₹300 cash on delivery.
              </p>
              <button
                type="button"
                onClick={onGoToCheckout}
                className="inline-flex items-center gap-2 rounded-full bg-[#141218] hover:bg-[#D2F836] text-white hover:text-[#141218] font-sans font-semibold text-sm px-6 py-3.5 transition-colors cursor-pointer"
              >
                <span>Order Now — ₹299 Advance</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="lg:col-span-4">
              <div className="rounded-2xl overflow-hidden border border-white/25 aspect-[4/3.8] bg-white/10">
                <img
                  src="/images/edition01/front-portrait.png"
                  alt="LOOMX Chest Mark and Tap-to-Connect Patch"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. REVIEWS */}
      <section id="reviews" className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#5E33B8]">
              Early Wearers
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold mt-1">
              Built for creators &amp; everyday connectors.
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
                <p className="text-sm leading-relaxed text-[#141218]/80">&ldquo;{rev.quote}&rdquo;</p>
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

      {/* 8. FAQS */}
      <section id="faq" className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-[#5E33B8]">
            Edition 01 Guide
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold mt-1">Common Questions</h2>
        </div>

        <div className="space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-[#141218]/10 bg-white overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-sans font-semibold text-sm sm:text-base">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-[#5E33B8] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[#141218]/75 leading-relaxed border-t border-[#141218]/8 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
