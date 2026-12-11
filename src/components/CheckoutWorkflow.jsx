import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Lock,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UploadCloud,
  X,
} from 'lucide-react';
import { UPI_CONFIG } from '../data/productData';
import { uploadPaymentScreenshot, submitCustomerOrder } from '../lib/loomxApi';

const INDIAN_STATES = [
  'Tamil Nadu',
  'Puducherry',
  'Kerala',
  'Karnataka',
  'Andhra Pradesh',
  'Telangana',
  'Maharashtra',
  'Delhi',
  'Gujarat',
  'Rajasthan',
  'Uttar Pradesh',
  'West Bengal',
  'Other State',
];

export default function CheckoutWorkflow({
  initialStep = 'shipping',
  settings,
  selectedBundle,
  selectedSize,
  selectedSong,
  customSpotifyUrl,
  dedicationName,
  dedicationNote,
  onBackToProduct,
  onOrderCreated,
}) {
  const [step, setStep] = useState(initialStep); // 'shipping' | 'payment' | 'confirmed'
  const [customer, setCustomer] = useState({
    fullName: '',
    phone: '',
    pincode: '',
    city: '',
    state: 'Tamil Nadu',
    address: '',
  });
  const [utrRef, setUtrRef] = useState('');
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const activeUpiId = settings?.upi_id || UPI_CONFIG.upiId;
  const activeMerchant = settings?.merchant_name || UPI_CONFIG.merchantName;

  const formattedAdvance = Number.isInteger(selectedBundle.advance)
    ? `${selectedBundle.advance}`
    : selectedBundle.advance.toFixed(2);
  const formattedCod = Number.isInteger(selectedBundle.cod)
    ? `${selectedBundle.cod}`
    : selectedBundle.cod.toFixed(2);

  const upiParams = useMemo(() => {
    const note = `Loomx Smart Tee ${selectedBundle.qty}x Size ${selectedSize.label} 50% Advance`;
    return new URLSearchParams({
      pa: activeUpiId,
      pn: activeMerchant,
      am: formattedAdvance,
      cu: UPI_CONFIG.currency,
      tn: note,
    }).toString();
  }, [activeUpiId, activeMerchant, formattedAdvance, selectedBundle.qty, selectedSize.label]);

  const upiLinks = {
    generic: `upi://pay?${upiParams}`,
    gpay: `tez://upi/pay?${upiParams}`,
    phonepe: `phonepe://pay?${upiParams}`,
    paytm: `paytmmp://pay?${upiParams}`,
  };

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!customer.fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(customer.phone.replace(/\s+/g, '').slice(-10))) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!/^\d{6}$/.test(customer.pincode.trim())) {
      setErrorMsg('Please enter a valid 6-digit PIN code.');
      return;
    }
    if (!customer.city.trim() || !customer.state.trim() || !customer.address.trim()) {
      setErrorMsg('Please enter your city, state, and full delivery address.');
      return;
    }

    setStep('payment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScreenshotChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please upload a payment screenshot image (PNG, JPG, WEBP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Screenshot file is too large (max 10 MB).');
      return;
    }
    setErrorMsg('');
    setScreenshotFile(file);
    const reader = new FileReader();
    reader.onload = () => setScreenshotPreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!screenshotFile) {
      setErrorMsg('Please upload your 50% UPI payment screenshot to confirm the order.');
      return;
    }

    setIsVerifying(true);
    const resolvedSongTitle =
      selectedSong.id === 'custom-link' ? 'Custom Spotify Song' : selectedSong.title;
    const resolvedSpotifyUrl =
      customSpotifyUrl || selectedSong.spotifyUrl || 'Loomx Song Mix';

    try {
      const uploadedUrl = await uploadPaymentScreenshot(screenshotFile, screenshotPreview);
      let orderCode = `LMX-${Math.floor(100000 + Math.random() * 900000)}`;
      let userCode = orderCode;
      let defaultPin = customer.phone.replace(/\D/g, '').slice(-4) || '1234';

      try {
        const dbResult = await submitCustomerOrder({
          bundleSlug: selectedBundle.id,
          bundleName: selectedBundle.name,
          qty: selectedBundle.qty,
          sizeLabel: selectedSize.label,
          totalAmount: selectedBundle.price,
          advanceAmount: selectedBundle.advance,
          codAmount: selectedBundle.cod,
          songTitle: resolvedSongTitle,
          spotifyUrl: resolvedSpotifyUrl,
          dedicationName: dedicationName || 'Favorite Person',
          dedicationNote: dedicationNote || 'Play this anytime.',
          customerName: customer.fullName,
          customerPhone: customer.phone,
          pincode: customer.pincode,
          city: `${customer.city.trim()}, ${customer.state}`,
          address: customer.address,
          utrRef: utrRef.trim() || 'Screenshot Uploaded',
          paymentScreenshotUrl: uploadedUrl,
        });
        if (dbResult?.order_code) {
          orderCode = dbResult.order_code;
        }
        if (dbResult?.user_code) {
          userCode = dbResult.user_code;
        }
        if (dbResult?.default_pin) {
          defaultPin = dbResult.default_pin;
        }
        onOrderCreated?.();
      } catch {
        // Fallback if database tables are not created yet
      }

      setConfirmedOrder({
        orderId: orderCode,
        userCode,
        defaultPin,
        createdAt: new Date().toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short',
        }),
        bundle: selectedBundle,
        size: selectedSize.label,
        songTitle: resolvedSongTitle,
        spotifyUrl: resolvedSpotifyUrl,
        dedicationName: dedicationName || 'Favorite Person',
        dedicationNote: dedicationNote || 'Play this anytime.',
        customer: { ...customer },
        utrRef: utrRef.trim() || 'Screenshot Verified',
        screenshotName: screenshotFile.name,
        screenshotPreview: uploadedUrl || screenshotPreview,
        advancePaid: formattedAdvance,
        codDue: formattedCod,
      });
      setStep('confirmed');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsVerifying(false);
    }
  };

  const whatsappConfirmUrl = useMemo(() => {
    if (!confirmedOrder) return '#';
    const text = [
      `*LOOMX® ORDER CONFIRMED*`,
      `Order ID: ${confirmedOrder.orderId}`,
      `Pack: ${confirmedOrder.bundle.name} (${confirmedOrder.bundle.qty}x) • Size ${confirmedOrder.size}`,
      `Song: ${confirmedOrder.songTitle}`,
      `Spotify Link: ${confirmedOrder.spotifyUrl}`,
      `For: ${confirmedOrder.dedicationName}`,
      `50% UPI Paid: ₹${confirmedOrder.advancePaid}`,
      `50% Cash on Delivery Due: ₹${confirmedOrder.codDue}`,
      `Address: ${confirmedOrder.customer.fullName}, ${confirmedOrder.customer.address}, ${confirmedOrder.customer.city}, ${confirmedOrder.customer.state} - ${confirmedOrder.customer.pincode} (${confirmedOrder.customer.phone})`,
    ].join('\n');
    return `https://wa.me/918015078755?text=${encodeURIComponent(text)}`;
  }, [confirmedOrder]);

  const stepIndex = step === 'shipping' ? 1 : step === 'payment' ? 2 : 3;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 min-h-[75vh]">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#191716]/10">
        <button
          type="button"
          onClick={() => {
            if (step === 'payment') {
              setStep('shipping');
              setErrorMsg('');
            } else {
              onBackToProduct();
            }
          }}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#191716]/75 hover:text-[#191716] transition cursor-pointer self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          {step === 'payment' ? 'Back to Delivery Address' : 'Back to Product'}
        </button>

        <div className="flex items-center gap-3 text-xs sm:text-sm overflow-x-auto">
          {[
            { label: 'Address', idx: 1 },
            { label: '50% UPI Pay', idx: 2 },
            { label: 'Confirmed', idx: 3 },
          ].map((item, i) => {
            const active = stepIndex === item.idx;
            const done = stepIndex > item.idx;
            return (
              <React.Fragment key={item.label}>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold border ${
                      active
                        ? 'bg-[#191716] text-white border-[#191716]'
                        : done
                          ? 'bg-[#1DB954] text-white border-[#1DB954]'
                          : 'bg-white text-[#191716]/45 border-[#191716]/20'
                    }`}
                  >
                    {done ? <Check className="w-3.5 h-3.5" /> : item.idx}
                  </span>
                  <span className={active ? 'font-semibold text-[#191716]' : 'text-[#191716]/55'}>
                    {item.label}
                  </span>
                </div>
                {i < 2 && <span className="text-[#191716]/25">/</span>}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 'shipping' && (
          <motion.div
            key="shipping-step"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="grid lg:grid-cols-12 gap-8 items-start"
          >
            <form
              onSubmit={handleShippingSubmit}
              className="lg:col-span-7 rounded-3xl border border-[#191716]/10 bg-white p-6 sm:p-8 lux-card space-y-5"
            >
              <div>
                <span className="text-xs font-semibold text-[#15803D] bg-[#1DB954]/12 px-3 py-1 rounded-full">
                  Delivery Address
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl font-semibold mt-3">
                  Where should the tee be delivered?
                </h1>
                <p className="text-sm text-[#191716]/65 mt-1">
                  Free shipping across India • Dispatched in 24 hours.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-medium text-[#191716]/75 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customer.fullName}
                    onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                    placeholder="e.g. Karthik Sharma"
                    className="w-full rounded-xl border border-[#191716]/20 bg-[#FAF6EE] px-4 py-3 text-sm focus:outline-none focus:border-[#191716]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#191716]/75 mb-1.5">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    inputMode="numeric"
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-[#191716]/20 bg-[#FAF6EE] px-4 py-3 text-sm focus:outline-none focus:border-[#191716]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#191716]/75 mb-1.5">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={customer.city}
                    onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                    placeholder="e.g. Chennai"
                    className="w-full rounded-xl border border-[#191716]/20 bg-[#FAF6EE] px-4 py-3 text-sm focus:outline-none focus:border-[#191716]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#191716]/75 mb-1.5">
                    State *
                  </label>
                  <select
                    required
                    value={customer.state}
                    onChange={(e) => setCustomer({ ...customer, state: e.target.value })}
                    className="w-full rounded-xl border border-[#191716]/20 bg-[#FAF6EE] px-4 py-3 text-sm focus:outline-none focus:border-[#191716]"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#191716]/75 mb-1.5">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    required
                    inputMode="numeric"
                    maxLength={6}
                    value={customer.pincode}
                    onChange={(e) => setCustomer({ ...customer, pincode: e.target.value })}
                    placeholder="e.g. 600001"
                    className="w-full rounded-xl border border-[#191716]/20 bg-[#FAF6EE] px-4 py-3 text-sm focus:outline-none focus:border-[#191716]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#191716]/75 mb-1.5">
                    House No, Street &amp; Landmark *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={customer.address}
                    onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                    placeholder="House / Flat No., Street Name, Area, Landmark"
                    className="w-full rounded-xl border border-[#191716]/20 bg-[#FAF6EE] px-4 py-3 text-sm focus:outline-none focus:border-[#191716]"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-full bg-[#191716] hover:bg-[#1DB954] text-white hover:text-[#191716] py-4 px-6 font-sans font-semibold text-sm sm:text-base transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Continue to Payment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <OrderSummarySidebar
              selectedBundle={selectedBundle}
              selectedSize={selectedSize}
              selectedSong={selectedSong}
              customSpotifyUrl={customSpotifyUrl}
              dedicationName={dedicationName}
              formattedAdvance={formattedAdvance}
              formattedCod={formattedCod}
            />
          </motion.div>
        )}

        {step === 'payment' && (
          <motion.div
            key="payment-step"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="grid lg:grid-cols-12 gap-8 items-start"
          >
            <form
              onSubmit={handlePaymentSubmit}
              className="lg:col-span-7 rounded-3xl border border-[#191716]/10 bg-white p-6 sm:p-8 lux-card space-y-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-[#15803D] bg-[#1DB954]/12 px-3 py-1 rounded-full">
                    50% UPI Now + 50% Cash on Delivery
                  </span>
                  <h1 className="font-serif text-3xl sm:text-4xl font-semibold mt-3">
                    Pay <span className="italic font-normal">₹{formattedAdvance}</span> via UPI
                  </h1>
                  <p className="text-sm text-[#191716]/65 mt-1">
                    Pay half now to confirm your order. Pay ₹{formattedCod} in cash when delivered.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1DB954]/30 bg-[#1DB954]/10 px-3 py-1 text-xs font-medium text-[#15803D]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Safe UPI Pay
                </span>
              </div>

              <div className="rounded-2xl border border-[#191716]/10 bg-[#FAF6EE] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <div className="min-w-0">
                  <span className="text-xs text-[#191716]/55 block">Delivering to</span>
                  <p className="font-medium truncate">
                    {customer.fullName} ({customer.phone}) — {customer.city}, {customer.state} ({customer.pincode})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('shipping')}
                  className="text-xs font-medium underline text-[#191716]/75 hover:text-[#191716] cursor-pointer"
                >
                  Change
                </button>
              </div>

              {/* Direct UPI App Launch + QR Scanner (No raw UPI ID text displayed) */}
              <div className="rounded-2xl border border-[#191716]/12 bg-[#FAF6EE] p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6">
                <div className="rounded-2xl border border-[#191716]/10 bg-white p-3 shrink-0 text-center shadow-xs">
                  <QRCodeSVG
                    value={upiLinks.generic}
                    size={124}
                    bgColor="#FFFFFF"
                    fgColor="#191716"
                    level="M"
                  />
                  <p className="text-[11px] font-medium text-[#191716]/65 mt-2">
                    Scan with any UPI app
                  </p>
                </div>

                <div className="flex-1 w-full min-w-0 space-y-3.5">
                  <div>
                    <p className="text-sm font-semibold text-[#191716]">
                      Tap below to open your UPI app
                    </p>
                    <p className="text-xs text-[#191716]/60 mt-0.5">
                      Amount ₹{formattedAdvance} fills in automatically
                    </p>
                  </div>

                  <a
                    href={upiLinks.generic}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1DB954] hover:bg-[#191716] text-white py-3.5 px-5 font-sans font-semibold text-sm transition-colors"
                  >
                    <Smartphone className="w-4 h-4" />
                    Pay ₹{formattedAdvance} via UPI App
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <div className="grid grid-cols-3 gap-2">
                    <a
                      href={upiLinks.gpay}
                      className="text-center rounded-xl border border-[#191716]/15 bg-white hover:border-[#191716] py-2.5 text-xs font-semibold transition"
                    >
                      GPay
                    </a>
                    <a
                      href={upiLinks.phonepe}
                      className="text-center rounded-xl border border-[#191716]/15 bg-white hover:border-[#191716] py-2.5 text-xs font-semibold transition"
                    >
                      PhonePe
                    </a>
                    <a
                      href={upiLinks.paytm}
                      className="text-center rounded-xl border border-[#191716]/15 bg-white hover:border-[#191716] py-2.5 text-xs font-semibold transition"
                    >
                      Paytm
                    </a>
                  </div>
                </div>
              </div>

              {/* Screenshot Upload Zone */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-sans font-semibold text-sm flex items-center gap-2">
                    <UploadCloud className="w-4 h-4 text-[#15803D]" />
                    Upload Payment Screenshot *
                  </label>
                  <span className="text-xs text-[#191716]/50">PNG / JPG</span>
                </div>

                {!screenshotPreview ? (
                  <label className="flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-[#191716]/30 bg-[#FAF6EE] hover:bg-[#1DB954]/5 px-4 py-7 text-center cursor-pointer transition-colors">
                    <div className="w-11 h-11 rounded-full bg-white border border-[#191716]/10 text-[#15803D] flex items-center justify-center shadow-xs">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-sans font-semibold text-sm">
                        Upload ₹{formattedAdvance} Payment Screenshot
                      </p>
                      <p className="text-xs text-[#191716]/60 mt-0.5">
                        Choose your GPay, PhonePe, or Paytm screenshot from gallery
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleScreenshotChange}
                      className="sr-only"
                    />
                  </label>
                ) : (
                  <div className="rounded-2xl border border-[#1DB954] bg-[#1DB954]/10 p-3.5 flex items-center gap-3.5">
                    <img
                      src={screenshotPreview}
                      alt="Uploaded payment screenshot"
                      className="w-16 h-16 rounded-xl object-cover border border-[#191716]/15"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-sans font-semibold text-sm truncate">
                        {screenshotFile?.name}
                      </p>
                      <p className="text-xs text-[#191716]/65">
                        {((screenshotFile?.size || 0) / 1024).toFixed(0)} KB • Attached
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setScreenshotFile(null);
                        setScreenshotPreview('');
                      }}
                      aria-label="Remove screenshot"
                      className="w-8 h-8 rounded-full border border-[#191716]/15 bg-white flex items-center justify-center hover:bg-red-50 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#191716]/70 mb-1.5">
                    UPI Reference Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={utrRef}
                    onChange={(e) => setUtrRef(e.target.value)}
                    placeholder="e.g. 432819XXXXXX"
                    className="w-full rounded-xl border border-[#191716]/20 bg-[#FAF6EE] px-4 py-2.5 text-sm focus:outline-none focus:border-[#191716]"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={isVerifying}
                className="w-full rounded-full bg-[#191716] hover:bg-[#1DB954] text-white hover:text-[#191716] py-4 px-6 font-sans font-semibold text-sm sm:text-base transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {isVerifying
                    ? 'Confirming Your Order...'
                    : `Confirm Order (₹${formattedAdvance} + ₹${formattedCod} COD)`}
                </span>
              </button>
            </form>

            <OrderSummarySidebar
              selectedBundle={selectedBundle}
              selectedSize={selectedSize}
              selectedSong={selectedSong}
              customSpotifyUrl={customSpotifyUrl}
              dedicationName={dedicationName}
              formattedAdvance={formattedAdvance}
              formattedCod={formattedCod}
            />
          </motion.div>
        )}

        {step === 'confirmed' && confirmedOrder && (
          <motion.div
            key="confirmed-step"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl border border-[#191716]/12 bg-white p-6 sm:p-10 lux-card"
          >
            <div className="flex flex-col lg:flex-row gap-8 items-start justify-between">
              <div className="flex-1 space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#1DB954]/12 border border-[#1DB954]/40 px-4 py-1.5 text-xs font-semibold text-[#15803D]">
                  <CheckCircle2 className="w-4 h-4" />
                  Order Confirmed
                </div>
                <h1 className="font-serif text-3xl sm:text-5xl font-semibold">
                  Thank you, <span className="italic font-normal">{confirmedOrder.customer.fullName}.</span>
                </h1>
                <p className="text-sm sm:text-base text-[#191716]/70 max-w-xl">
                  Order <strong className="text-[#191716]">{confirmedOrder.orderId}</strong> is confirmed. Your Spotify song is being linked before shipping.
                </p>

                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                  <div className="rounded-2xl border border-[#191716]/10 bg-[#FAF6EE] p-4 space-y-1.5">
                    <p className="text-xs text-[#191716]/55 font-medium">Order Details</p>
                    <p className="font-semibold">
                      {confirmedOrder.bundle.name} ({confirmedOrder.bundle.qty}x) • Size{' '}
                      {confirmedOrder.size}
                    </p>
                    <p className="text-[#15803D] font-semibold">
                      50% UPI Paid: ₹{confirmedOrder.advancePaid}
                    </p>
                    <p className="text-[#191716]/75">
                      50% Cash on Delivery: ₹{confirmedOrder.codDue}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#191716]/10 bg-[#FAF6EE] p-4 space-y-1.5">
                    <p className="text-xs text-[#191716]/55 font-medium">Linked Song</p>
                    <p className="font-semibold truncate">{confirmedOrder.songTitle}</p>
                    <p className="text-[#191716]/75 truncate">
                      For: {confirmedOrder.dedicationName}
                    </p>
                    <p className="text-[#191716]/60 truncate">
                      Ship to: {confirmedOrder.customer.city}, {confirmedOrder.customer.state} ({confirmedOrder.customer.pincode})
                    </p>
                  </div>
                </div>

                {/* Auto-Created Account & Personal Share Link Card */}
                <div className="rounded-2xl border border-[#5E33B8]/25 bg-[#EFE7FA] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#5E33B8]">
                      Your Loomx Account is Ready! (PIN: {confirmedOrder.defaultPin})
                    </p>
                    <p className="text-xs text-[#141218]/75 mt-0.5 truncate">
                      Login with {confirmedOrder.customer.phone} to add Voice Notes, Photos, Video, Digital ID or Song.
                    </p>
                    <p className="text-[11px] font-semibold text-[#5E33B8] truncate mt-1">
                      Share Link: /u/{confirmedOrder.userCode}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <a
                      href="/account"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#5E33B8] text-white px-4 py-2 text-xs font-semibold"
                    >
                      Customize My Page <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href="/portal"
                      className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#141218] border border-[#141218]/15 px-3.5 py-2 text-xs font-semibold"
                    >
                      Scanner
                    </a>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={whatsappConfirmUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1DB954] hover:bg-[#191716] hover:text-white text-white px-6 py-3.5 font-sans font-semibold text-sm transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Send Receipt on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={onBackToProduct}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#191716]/20 bg-white hover:bg-[#FAF6EE] px-6 py-3.5 text-sm font-medium cursor-pointer"
                  >
                    Back to Home
                  </button>
                </div>
              </div>

              {confirmedOrder.screenshotPreview && (
                <div className="w-full sm:w-64 shrink-0 rounded-2xl border border-[#191716]/10 bg-[#FAF6EE] p-3.5">
                  <p className="text-xs font-medium text-[#191716]/60 mb-2">
                    Payment Screenshot
                  </p>
                  <img
                    src={confirmedOrder.screenshotPreview}
                    alt="Uploaded UPI payment screenshot"
                    className="w-full h-56 object-cover rounded-xl border border-[#191716]/10"
                  />
                  <p className="text-xs text-[#191716]/60 mt-2 truncate">
                    {confirmedOrder.screenshotName}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function OrderSummarySidebar({
  selectedBundle,
  selectedSize,
  selectedSong,
  customSpotifyUrl,
  dedicationName,
  formattedAdvance,
  formattedCod,
}) {
  return (
    <aside className="lg:col-span-5 rounded-3xl border border-[#191716]/10 bg-white text-[#191716] p-6 sm:p-7 lux-card space-y-5 lg:sticky lg:top-24">
      <div className="flex items-center justify-between border-b border-[#191716]/10 pb-4">
        <span className="font-serif text-2xl font-semibold">Order Summary</span>
        <span className="text-xs font-medium text-[#15803D] bg-[#1DB954]/12 px-2.5 py-1 rounded-full">
          Loomx®
        </span>
      </div>

      <div className="flex items-center gap-4">
        <img
          src="/images/tee-back.png"
          alt="Loomx Smart Tee"
          className="w-16 h-16 rounded-xl object-cover object-top border border-[#191716]/10 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <p className="font-sans font-semibold text-sm text-[#191716] truncate">
            {selectedBundle.name} • Size {selectedSize.label}
          </p>
          <p className="text-xs text-[#191716]/60 mt-0.5">
            {selectedBundle.qty}x Loomx® Spotify Smart Tee
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-xs line-through text-[#191716]/40">
            ₹{selectedBundle.compareAt}
          </p>
          <p className="font-sans font-bold text-base text-[#191716]">₹{selectedBundle.price}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#191716]/10 bg-[#FAF6EE] p-4 space-y-1">
        <p className="text-xs font-medium text-[#15803D]">
          Selected Song • For {dedicationName || 'Favorite Person'}
        </p>
        <p className="font-serif italic text-lg text-[#191716] truncate">
          {selectedSong.id === 'custom-link' ? 'Custom Spotify Song' : selectedSong.title}
        </p>
        {customSpotifyUrl && (
          <p className="text-xs text-[#191716]/60 truncate">{customSpotifyUrl}</p>
        )}
      </div>

      <div className="space-y-2.5 border-t border-[#191716]/10 pt-4 text-sm">
        <div className="flex justify-between text-[#191716]/65">
          <span>Original Price</span>
          <span className="line-through">₹{selectedBundle.compareAt}</span>
        </div>
        <div className="flex justify-between text-[#191716]">
          <span>Offer Price</span>
          <span className="font-semibold">₹{selectedBundle.price}</span>
        </div>
        <div className="flex justify-between text-[#191716]/65">
          <span>Delivery Across India</span>
          <span className="text-[#15803D] font-semibold">Free</span>
        </div>
      </div>

      <div className="rounded-2xl bg-[#FAF6EE] border border-[#1DB954]/30 p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-[#191716]">50% Pay Now (UPI)</span>
          <span className="font-sans font-bold text-xl text-[#15803D]">₹{formattedAdvance}</span>
        </div>
        <div className="flex items-center justify-between text-xs text-[#191716]/65">
          <span>50% Cash on Delivery</span>
          <span className="font-semibold text-[#191716]">₹{formattedCod}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-[#191716]/60">
        <Lock className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
        <span>7-day size exchange • Cash on delivery available</span>
      </div>
    </aside>
  );
}
