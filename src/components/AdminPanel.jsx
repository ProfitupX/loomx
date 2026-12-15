import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  Check,
  Database,
  Edit3,
  Eye,
  Lock,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
  MessageSquare,
  Music,
  HelpCircle,
  ExternalLink,
  KeyRound,
  Users,
  Copy,
} from 'lucide-react';
import {
  adminLogin,
  adminLogout,
  adminFetchAll,
  adminUpsertOrder,
  adminDeleteOrder,
  adminUpdateSettings,
  adminUpsertBundle,
  adminDeleteBundle,
  adminUpsertSize,
  adminDeleteSize,
  adminUpsertSong,
  adminDeleteSong,
  adminUpsertReview,
  adminDeleteReview,
  adminUpsertFaq,
  adminDeleteFaq,
  adminChangePassword,
  adminUpsertUser,
  adminDeleteUser,
  adminEnsureOrderAccounts,
  adminListGenesisClaims,
  adminUpsertGenesisClaim,
  adminDeleteGenesisClaim,
} from '../lib/loomxApi';

import { AfterglowAsterisk } from './RetroIllustrations';

const STORAGE_TOKEN_KEY = 'loomx_admin_session_token';

const TABS = [
  { id: 'orders', label: 'Orders', icon: Package },
  { id: 'users', label: 'Users & Links', icon: Users },
  { id: 'genesis', label: 'AR & Genesis', icon: Sparkles },
  { id: 'catalog', label: 'Product & Pricing', icon: Settings },
  { id: 'songs', label: 'Spotify Songs', icon: Music },
  { id: 'reviews', label: 'Reviews', icon: MessageSquare },
  { id: 'faqs', label: 'FAQs', icon: HelpCircle },
];

export default function AdminPanel({ onExitAdmin, onDataMutated }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(STORAGE_TOKEN_KEY) || '');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [schemaMissing, setSchemaMissing] = useState(false);

  const [activeTab, setActiveTab] = useState('orders');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');

  // Full DB state
  const [data, setData] = useState({
    settings: null,
    bundles: [],
    sizes: [],
    songs: [],
    orders: [],
    reviews: [],
    faqs: [],
    users: [],
  });

  // Search & modal states
  const [orderSearch, setOrderSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [proofPreviewUrl, setProofPreviewUrl] = useState('');

  const [editingOrder, setEditingOrder] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [editingGenesis, setEditingGenesis] = useState(null);
  const [genesisClaims, setGenesisClaims] = useState([]);
  const [editingBundle, setEditingBundle] = useState(null);
  const [editingSize, setEditingSize] = useState(null);
  const [editingSong, setEditingSong] = useState(null);
  const [editingReview, setEditingReview] = useState(null);
  const [editingFaq, setEditingFaq] = useState(null);
  const [settingsForm, setSettingsForm] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadAll = useCallback(
    async (activeToken) => {
      if (!activeToken) return;
      setLoading(true);
      try {
        const [res, claimsRes] = await Promise.all([
          adminFetchAll(activeToken),
          adminListGenesisClaims(activeToken).catch(() => []),
        ]);
        setData(res);
        setGenesisClaims(claimsRes || []);
        setSettingsForm(res.settings);
        setSchemaMissing(false);
      } catch (err) {
        const msg = err.message || '';
        if (msg.toLowerCase().includes('unauthorized') || msg.toLowerCase().includes('invalid')) {
          sessionStorage.removeItem(STORAGE_TOKEN_KEY);
          setToken('');
          setAuthError('Session expired. Please sign in again.');
        } else if (msg.includes('Could not find the function') || msg.includes('PGRST202')) {
          setSchemaMissing(true);
        } else {
          notify(`Error: ${msg}`);
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (token) {
      loadAll(token);
    }
  }, [token, loadAll]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setSchemaMissing(false);
    setIsLoggingIn(true);
    try {
      const res = await adminLogin(password);
      sessionStorage.setItem(STORAGE_TOKEN_KEY, res.token);
      setToken(res.token);
      setPassword('');
    } catch (err) {
      const msg = err.message || 'Login failed';
      if (msg.includes('Could not find the function') || msg.includes('PGRST202') || msg.includes('404')) {
        setSchemaMissing(true);
        setAuthError(
          'Database schema is not installed on Supabase yet. Please run supabase/schema.sql in your Supabase SQL Editor first.'
        );
      } else {
        setAuthError('Incorrect password. Access denied.');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await adminLogout(token);
    sessionStorage.removeItem(STORAGE_TOKEN_KEY);
    setToken('');
  };

  const refreshAndSync = async (message) => {
    await loadAll(token);
    onDataMutated?.();
    if (message) notify(message);
  };

  // Filtered Orders
  const filteredOrders = (data.orders || []).filter((o) => {
    const q = orderSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (o.order_code || '').toLowerCase().includes(q) ||
      (o.customer_name || '').toLowerCase().includes(q) ||
      (o.customer_phone || '').toLowerCase().includes(q) ||
      (o.city || '').toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'ALL' || o.order_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // KPI Metrics
  const totalOrders = data.orders?.length || 0;
  const totalAdvanceCollected = (data.orders || []).reduce(
    (sum, o) => sum + (o.payment_status !== 'Rejected' && o.payment_status !== 'Refunded' ? Number(o.advance_amount || 0) : 0),
    0
  );
  const pendingVerifications = (data.orders || []).filter(
    (o) => o.payment_status === 'Pending Verification'
  ).length;
  const totalCodPipeline = (data.orders || []).reduce(
    (sum, o) => sum + (o.order_status !== 'Cancelled' ? Number(o.cod_amount || 0) : 0),
    0
  );

  // PRIVACY LOGIN GATE (Afterglow Royal Violet & Cream Theme)
  if (!token) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] text-[#141218] flex flex-col justify-center items-center px-4 py-10 relative overflow-hidden">
        <div className="absolute top-10 right-10 opacity-30 pointer-events-none hidden sm:block">
          <AfterglowAsterisk color="#F451A4" className="w-24 h-24" />
        </div>
        <div className="w-full max-w-md rounded-[28px] border border-[#141218]/10 bg-gradient-to-b from-[#EFE7FA] via-white to-white p-7 sm:p-9 lux-card space-y-6 relative z-10">
          <div className="flex items-center justify-between">
            <img src="/images/logo-dark.png" alt="Loomx" className="h-8 w-auto object-contain" />
            <button
              type="button"
              onClick={onExitAdmin}
              className="text-xs font-semibold text-[#5E33B8] hover:text-[#141218] inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Storefront
            </button>
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D2F836] px-3 py-1 text-xs font-bold text-[#141218]">
              <Lock className="w-3.5 h-3.5" />
              Private Admin Access
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold">
              Loomx <span className="italic font-normal text-[#5E33B8]">Control Room</span>
            </h1>
            <p className="text-sm text-[#141218]/65">
              Enter your private password to manage orders, UPI screenshots, pricing, and storefront content.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#141218]/75 mb-1.5">
                Admin Password
              </label>
              <input
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-[#141218]/20 bg-[#FAF6F0] px-4 py-3 text-sm focus:outline-none focus:border-[#5E33B8]"
              />
            </div>

            {authError && (
              <div className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {schemaMissing && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 space-y-2">
                <p className="font-semibold flex items-center gap-1.5">
                  <Database className="w-4 h-4" />
                  One-Time Database Setup Needed
                </p>
                <p>
                  Open your Supabase Dashboard → <strong>SQL Editor</strong>, paste the contents of{' '}
                  <code className="bg-amber-100 px-1 rounded">supabase/schema.sql</code>, and click{' '}
                  <strong>Run</strong>. Then sign in here!
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full rounded-full bg-[#141218] hover:bg-[#5E33B8] text-white py-3.5 px-5 font-sans font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {isLoggingIn ? 'Verifying...' : 'Unlock Admin Panel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#141218] pb-16">
      {/* Top Royal Violet Admin Strip */}
      <div className="bg-[#5E33B8] text-white py-1.5 px-4 text-center text-xs font-medium tracking-wide">
        LOOMX® ADMIN DASHBOARD • LIVE SUPABASE OPERATIONS
      </div>

      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-[#FAF6F0]/95 backdrop-blur-md border-b border-[#141218]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src="/images/logo-dark.png" alt="Loomx" className="h-7 sm:h-8 w-auto object-contain" />
            <span className="rounded-full bg-[#D2F836] text-[#141218] px-3 py-0.5 text-xs font-bold">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadAll(token)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#141218]/15 bg-white hover:border-[#5E33B8] px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#5E33B8] ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#141218]/15 bg-white hover:border-[#5E33B8] px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Storefront</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141218] text-white hover:bg-[#F451A4] px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 rounded-2xl bg-[#5E33B8] text-white px-4 py-3 text-sm font-medium shadow-xl flex items-center gap-2">
            <Check className="w-4 h-4 text-[#D2F836]" />
            <span>{toast}</span>
          </div>
        )}

        {/* KPI Cards in Matching Lilac / Lime / Pink / Cream Palette */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard label="Total Orders" value={String(totalOrders)} sub="All drops" bg="bg-[#EFE7FA]" />
          <KpiCard
            label="50% UPI Advance"
            value={`₹${totalAdvanceCollected.toLocaleString('en-IN')}`}
            sub="Advance pipeline"
            bg="bg-[#D2F836]"
          />
          <KpiCard
            label="Pending Check"
            value={String(pendingVerifications)}
            sub="Screenshots to verify"
            bg="bg-[#FCE7F3]"
          />
          <KpiCard
            label="COD Receivable"
            value={`₹${totalCodPipeline.toLocaleString('en-IN')}`}
            sub="Pay on delivery"
            bg="bg-white"
          />
        </div>

        {/* Tab Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'bg-[#5E33B8] text-white shadow-sm'
                    : 'bg-white border border-[#141218]/12 text-[#141218]/75 hover:border-[#5E33B8]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* ==================== TAB 1: ORDERS CRUD ==================== */}
        {activeTab === 'orders' && (
          <div className="rounded-3xl border border-[#191716]/10 bg-white p-5 sm:p-6 lux-card space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold">Orders &amp; UPI Verification</h2>
                <p className="text-xs text-[#191716]/60">
                  Verify customer payment screenshots, update dispatch status, or create/delete orders.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditingOrder({
                    id: null,
                    bundle_name: 'Solo Drop',
                    qty: 1,
                    size_label: 'L',
                    total_amount: 999,
                    advance_amount: 499.5,
                    cod_amount: 499.5,
                    song_title: 'Midnight Drive (Couple Blend)',
                    spotify_url: '',
                    dedication_name: '',
                    dedication_note: '',
                    customer_name: '',
                    customer_phone: '',
                    pincode: '',
                    city: '',
                    address: '',
                    utr_ref: '',
                    payment_screenshot_url: '',
                    payment_status: 'Pending Verification',
                    order_status: 'New Order',
                    admin_notes: '',
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] text-white hover:bg-[#191716] px-4 py-2.5 text-xs font-semibold transition cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                Add Order
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#191716]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search by order ID, name, phone, or city..."
                  className="w-full rounded-xl border border-[#191716]/15 bg-[#FAF6EE] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#191716]"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-[#191716]/15 bg-[#FAF6EE] px-4 py-2.5 text-sm focus:outline-none"
              >
                <option value="ALL">All Statuses</option>
                <option value="New Order">New Order</option>
                <option value="Song Synced">Song Synced</option>
                <option value="Dispatched">Dispatched</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#191716]/20 bg-[#FAF6EE] py-12 text-center text-sm text-[#191716]/60">
                No orders found yet. Customer orders from checkout appear here automatically.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-[#191716]/10 bg-[#FAF6EE] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-[#191716]">
                          {order.order_code}
                        </span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-white border border-[#191716]/10 font-medium">
                          {order.bundle_name} ({order.qty}x) • Size {order.size_label}
                        </span>
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                            order.payment_status === '50% UPI Verified' ||
                            order.payment_status === 'Fully Paid'
                              ? 'bg-[#1DB954]/15 text-[#15803D]'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {order.payment_status}
                        </span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#191716] text-white font-medium">
                          {order.order_status}
                        </span>
                      </div>

                      <p className="text-sm font-medium text-[#191716]">
                        {order.customer_name} • {order.customer_phone} • {order.city} ({order.pincode})
                      </p>
                      <p className="text-xs text-[#191716]/65 truncate">{order.address}</p>
                      <p className="text-xs text-[#15803D] font-medium truncate">
                        Song: {order.song_title} {order.dedication_name ? `• For ${order.dedication_name}` : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <div className="text-left lg:text-right mr-2">
                        <p className="text-sm font-bold">₹{order.total_amount}</p>
                        <p className="text-xs text-[#191716]/60">
                          UPI ₹{order.advance_amount} / COD ₹{order.cod_amount}
                        </p>
                      </div>

                      {order.payment_screenshot_url && (
                        <button
                          type="button"
                          onClick={() => setProofPreviewUrl(order.payment_screenshot_url)}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#191716]/15 bg-white hover:border-[#191716] px-3 py-2 text-xs font-medium cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#15803D]" />
                          Proof
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setEditingOrder({ ...order })}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#191716]/15 bg-white hover:border-[#191716] px-3 py-2 text-xs font-medium cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm(`Delete order ${order.order_code}?`)) return;
                          await adminDeleteOrder(token, order.id);
                          await refreshAndSync('Order deleted');
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-600 px-3 py-2 text-xs font-medium cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 1B: USERS & UNIQUE VIEW LINKS CRUD ==================== */}
        {activeTab === 'users' && (
          <div className="rounded-3xl border border-[#141218]/10 bg-white p-5 sm:p-6 lux-card space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold">
                  User Accounts &amp; T-Shirt Share Links
                </h2>
                <p className="text-xs text-[#141218]/65">
                  Every buyer gets an account (Mobile + 4-digit PIN) &amp; unique <code className="bg-[#EFE7FA] px-1.5 py-0.5 rounded">/u/LMX-XXXXXX</code> link to copy onto their tee NFC tag.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const count = await adminEnsureOrderAccounts(token);
                    await refreshAndSync(`Synced accounts for ${count} orders`);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#D2F836] hover:bg-[#5E33B8] hover:text-white text-[#141218] px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Sync All Orders to Accounts
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditingUser({
                      id: null,
                      mobile: '',
                      pin: '',
                      unique_code: '',
                      display_name: '',
                      tagline: '',
                      template_mode: 'song',
                      theme_id: 'afterglow',
                      auto_redirect_url: '',
                      song_title: 'Kanimaa (Retro)',
                      spotify_url: 'https://open.spotify.com/search/Kanimaa%20Santhosh%20Narayanan',
                      is_active: true,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#5E33B8] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Create User Account
                </button>
              </div>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#141218]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search by mobile number, name, or unique code..."
                className="w-full rounded-xl border border-[#141218]/15 bg-[#FAF6F0] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#5E33B8]"
              />
            </div>

            {(data.users || []).length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#141218]/20 bg-[#FAF6F0] py-10 text-center text-sm text-[#141218]/60">
                No user accounts yet. Orders create accounts automatically, or click &ldquo;Create User Account&rdquo; above.
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {(data.users || [])
                  .filter((u) => {
                    const q = userSearch.trim().toLowerCase();
                    return (
                      !q ||
                      (u.mobile || '').toLowerCase().includes(q) ||
                      (u.display_name || '').toLowerCase().includes(q) ||
                      (u.unique_code || '').toLowerCase().includes(q)
                    );
                  })
                  .map((u) => {
                    const shareUrl =
                      typeof window !== 'undefined'
                        ? `${window.location.origin}/u/${u.unique_code}`
                        : `/u/${u.unique_code}`;
                    return (
                      <div
                        key={u.id}
                        className="rounded-2xl border border-[#141218]/10 bg-[#FAF6F0] p-4 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-[#5E33B8] text-white px-2.5 py-0.5 text-xs font-bold">
                              {u.unique_code}
                            </span>
                            <span className="rounded-full bg-white border border-[#141218]/10 px-2 py-0.5 text-[11px] font-semibold">
                              {u.template_mode} • {u.theme_id}
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-[#5E33B8]">
                            {u.view_count || 0} views
                          </span>
                        </div>

                        <div>
                          <p className="font-semibold text-sm truncate">
                            {u.display_name || 'Loomx Member'} • 📱 {u.mobile}
                          </p>
                          <p className="text-xs text-[#141218]/65 truncate">{shareUrl}</p>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={async () => {
                              await navigator.clipboard?.writeText(shareUrl);
                              notify(`Copied ${shareUrl} for NFC tag`);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#D2F836] text-[#141218] px-3 py-1.5 text-xs font-bold cursor-pointer"
                          >
                            <Copy className="w-3 h-3" /> Copy NFC Link
                          </button>
                          <a
                            href={`/u/${u.unique_code}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#141218]/15 px-3 py-1.5 text-xs font-medium"
                          >
                            <ExternalLink className="w-3 h-3" /> View
                          </a>
                          <button
                            type="button"
                            onClick={() => setEditingUser({ ...u, pin: '' })}
                            className="rounded-lg bg-white border border-[#141218]/15 px-3 py-1.5 text-xs font-medium cursor-pointer"
                          >
                            Edit / PIN
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!confirm(`Delete account ${u.mobile} (${u.unique_code})?`)) return;
                              await adminDeleteUser(token, u.id);
                              await refreshAndSync('User account deleted');
                            }}
                            className="rounded-lg bg-white border border-red-200 text-red-600 px-2.5 py-1.5 text-xs cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 1C: GENESIS 001 AR OWNERSHIP CLAIMS ==================== */}
        {activeTab === 'genesis' && (
          <div className="rounded-3xl border border-[#191716]/10 bg-white p-6 lux-card space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold">
                  GENESIS 001 AR &amp; Secret Ownership Codes ({genesisClaims.length})
                </h2>
                <p className="text-xs text-[#191716]/65">
                  Create unique product-specific secret codes so genuine buyers can verify ownership after scanning their T-shirt in AR.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditingGenesis({
                    claim_code: '',
                    edition_number: `${String(genesisClaims.length + 1).padStart(3, '0')} / 100`,
                    collection_name: 'GENESIS 001',
                    artwork_slug: 'chrome_x',
                    owner_name: '',
                    owner_mobile: '',
                    owner_city: '',
                    is_claimed: false,
                    is_active: true,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#191716] hover:bg-[#5E33B8] text-white px-4 py-2 text-xs font-semibold cursor-pointer self-start sm:self-center"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Claim Code</span>
              </button>
            </div>

            {genesisClaims.length === 0 ? (
              <div className="rounded-2xl bg-[#FAF6F0] p-5 text-xs text-[#191716]/70">
                No claim codes loaded yet. Run the updated{' '}
                <code className="bg-white px-1.5 py-0.5 rounded">supabase/schema.sql</code> in Supabase SQL Editor to seed{' '}
                <strong>LMX-GEN-001</strong> – <strong>LMX-GEN-005</strong>, or add one here.
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-3">
                {genesisClaims.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-2xl border border-[#191716]/10 bg-[#FAF6F0] p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono font-bold text-sm text-[#5E33B8]">
                          {g.claim_code}
                        </span>
                        <span className="rounded-full bg-white border border-[#191716]/10 px-2 py-0.5 text-[11px] font-semibold">
                          {g.edition_number}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            g.is_claimed
                              ? 'bg-[#D2F836] text-[#141218]'
                              : 'bg-white text-[#141218]/65'
                          }`}
                        >
                          {g.is_claimed ? `Claimed • ${g.owner_name}` : 'Unclaimed'}
                        </span>
                      </div>
                      <p className="text-xs text-[#191716]/70">
                        {g.collection_name} • {g.artwork_slug} • {g.ar_scan_count || 0} AR scans
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingGenesis({ ...g })}
                        className="rounded-lg bg-white border border-[#191716]/15 px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm(`Delete claim code ${g.claim_code}?`)) return;
                          await adminDeleteGenesisClaim(token, g.id);
                          await refreshAndSync('Claim code deleted');
                        }}
                        className="rounded-lg bg-white border border-red-200 text-red-600 px-2.5 py-1.5 text-xs cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 2: SETTINGS, BUNDLES & SIZES CRUD ==================== */}
        {activeTab === 'catalog' && (
          <div className="space-y-6">
            {/* Global Product & UPI Settings */}
            {settingsForm && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await adminUpdateSettings(token, settingsForm);
                  await refreshAndSync('Storefront settings updated');
                }}
                className="rounded-3xl border border-[#191716]/10 bg-white p-6 lux-card space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-semibold">Product &amp; UPI Settings</h2>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(settingsForm.is_drop_live)}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, is_drop_live: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#1DB954]"
                    />
                    Drop Live
                  </label>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                  <Field
                    label="Product Title"
                    value={settingsForm.product_name || ''}
                    onChange={(v) => setSettingsForm({ ...settingsForm, product_name: v })}
                  />
                  <Field
                    label="Edition Tagline"
                    value={settingsForm.edition || ''}
                    onChange={(v) => setSettingsForm({ ...settingsForm, edition: v })}
                  />
                  <Field
                    label="Fabric Spec"
                    value={settingsForm.fabric || ''}
                    onChange={(v) => setSettingsForm({ ...settingsForm, fabric: v })}
                  />
                  <Field
                    label="Offer Price (₹)"
                    type="number"
                    value={settingsForm.offer_price ?? 999}
                    onChange={(v) => setSettingsForm({ ...settingsForm, offer_price: v })}
                  />
                  <Field
                    label="Real / MRP Price (₹)"
                    type="number"
                    value={settingsForm.real_price ?? 1199}
                    onChange={(v) => setSettingsForm({ ...settingsForm, real_price: v })}
                  />
                  <Field
                    label="Official UPI ID"
                    value={settingsForm.upi_id || ''}
                    onChange={(v) => setSettingsForm({ ...settingsForm, upi_id: v })}
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-full bg-[#191716] hover:bg-[#1DB954] text-white hover:text-[#191716] px-6 py-3 text-sm font-semibold transition-colors cursor-pointer"
                >
                  Save Product Settings
                </button>
              </form>
            )}

            {/* Bundles CRUD */}
            <div className="rounded-3xl border border-[#191716]/10 bg-white p-6 lux-card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold">Edition Packs (Bundles)</h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingBundle({
                      id: null,
                      slug: `pack-${Date.now().toString().slice(-4)}`,
                      name: '',
                      qty: 1,
                      badge: 'Limited',
                      tagline: '',
                      price: 999,
                      compare_at: 1199,
                      advance: 499.5,
                      cod: 499.5,
                      save_text: 'Save ₹200',
                      sort_order: (data.bundles?.length || 0) + 1,
                      is_active: true,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Pack
                </button>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                {(data.bundles || []).map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-[#191716]/10 bg-[#FAF6EE] p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm">{b.name}</p>
                        <p className="text-xs text-[#191716]/60">{b.qty} Tee(s) • {b.badge}</p>
                      </div>
                      <span className="font-bold text-sm">₹{b.price}</span>
                    </div>
                    <p className="text-xs text-[#191716]/65">{b.tagline}</p>
                    <div className="flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingBundle({ ...b })}
                        className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white border border-[#191716]/15 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm(`Delete bundle "${b.name}"?`)) return;
                          await adminDeleteBundle(token, b.id);
                          await refreshAndSync('Pack deleted');
                        }}
                        className="text-xs font-medium px-3 py-1.5 rounded-lg bg-white border border-red-200 text-red-600 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sizes & Stock CRUD */}
            <div className="rounded-3xl border border-[#191716]/10 bg-white p-6 lux-card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold">Sizes &amp; Live Stock</h2>
                <button
                  type="button"
                  onClick={() =>
                    setEditingSize({
                      id: null,
                      label: '',
                      stock: 10,
                      is_hot: false,
                      sort_order: (data.sizes?.length || 0) + 1,
                      is_active: true,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Size
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {(data.sizes || []).map((sz) => (
                  <div
                    key={sz.id}
                    className="rounded-2xl border border-[#191716]/10 bg-[#FAF6EE] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-base">{sz.label}</span>
                      <span className="text-xs font-medium text-[#15803D]">
                        {sz.stock} left
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingSize({ ...sz })}
                        className="flex-1 text-xs py-1 rounded-lg bg-white border border-[#191716]/15 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm(`Delete size ${sz.label}?`)) return;
                          await adminDeleteSize(token, sz.id);
                          await refreshAndSync('Size deleted');
                        }}
                        className="px-2 py-1 text-xs rounded-lg bg-white border border-red-200 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Security: Change Admin Password */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await adminChangePassword(token, newPassword);
                setNewPassword('');
                notify('Admin password updated');
              }}
              className="rounded-3xl border border-[#191716]/10 bg-white p-6 lux-card flex flex-col sm:flex-row items-end gap-4"
            >
              <div className="flex-1 w-full">
                <label className="text-xs font-medium text-[#191716]/70 flex items-center gap-1.5 mb-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-[#15803D]" />
                  Change Admin Password
                </label>
                <input
                  type="password"
                  minLength={6}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new admin password (min 6 chars)"
                  className="w-full rounded-xl border border-[#191716]/20 bg-[#FAF6EE] px-4 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#191716] text-white px-6 py-2.5 text-sm font-semibold cursor-pointer shrink-0"
              >
                Update Password
              </button>
            </form>
          </div>
        )}

        {/* ==================== TAB 3: SPOTIFY SONGS CRUD ==================== */}
        {activeTab === 'songs' && (
          <div className="rounded-3xl border border-[#191716]/10 bg-white p-6 lux-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold">Spotify Song Presets</h2>
              <button
                type="button"
                onClick={() =>
                  setEditingSong({
                    id: null,
                    slug: `song-${Date.now().toString().slice(-4)}`,
                    title: '',
                    artist: '',
                    duration: '3:20',
                    mood: 'Romantic Vibe',
                    spotify_url: '',
                    dedication_placeholder: 'For my favorite person...',
                    sort_order: (data.songs?.length || 0) + 1,
                    is_active: true,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Song
              </button>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {(data.songs || []).map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl border border-[#191716]/10 bg-[#FAF6EE] p-4 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="text-xs font-medium text-[#15803D]">{s.mood}</span>
                    <p className="font-semibold text-sm truncate">{s.title}</p>
                    <p className="text-xs text-[#191716]/65 truncate">{s.artist}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingSong({ ...s })}
                      className="text-xs px-3 py-1.5 rounded-lg bg-white border border-[#191716]/15 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!confirm(`Delete song "${s.title}"?`)) return;
                        await adminDeleteSong(token, s.id);
                        await refreshAndSync('Song deleted');
                      }}
                      className="text-xs px-2.5 py-1.5 rounded-lg bg-white border border-red-200 text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB 4: REVIEWS CRUD ==================== */}
        {activeTab === 'reviews' && (
          <div className="rounded-3xl border border-[#191716]/10 bg-white p-6 lux-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold">Customer Reviews</h2>
              <button
                type="button"
                onClick={() =>
                  setEditingReview({
                    id: null,
                    customer_name: '',
                    city: '',
                    tag: 'Verified Drop',
                    rating: 5,
                    quote: '',
                    linked_track: 'Linked: "Our Song"',
                    is_published: true,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Review
              </button>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {(data.reviews || []).map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-[#191716]/10 bg-[#FAF6EE] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm">
                      {r.customer_name} • {r.city}
                    </p>
                    <span className="text-xs text-[#15803D] font-medium">{r.rating}★</span>
                  </div>
                  <p className="text-xs text-[#191716]/75">&ldquo;{r.quote}&rdquo;</p>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditingReview({ ...r })}
                      className="text-xs px-3 py-1.5 rounded-lg bg-white border border-[#191716]/15 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!confirm(`Delete review by ${r.customer_name}?`)) return;
                        await adminDeleteReview(token, r.id);
                        await refreshAndSync('Review deleted');
                      }}
                      className="text-xs px-3 py-1.5 rounded-lg bg-white border border-red-200 text-red-600 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB 5: FAQs CRUD ==================== */}
        {activeTab === 'faqs' && (
          <div className="rounded-3xl border border-[#191716]/10 bg-white p-6 lux-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold">Storefront FAQs</h2>
              <button
                type="button"
                onClick={() =>
                  setEditingFaq({
                    id: null,
                    question: '',
                    answer: '',
                    sort_order: (data.faqs?.length || 0) + 1,
                    is_published: true,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add FAQ
              </button>
            </div>
            <div className="space-y-3">
              {(data.faqs || []).map((f) => (
                <div
                  key={f.id}
                  className="rounded-2xl border border-[#191716]/10 bg-[#FAF6EE] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-sm">{f.question}</p>
                    <p className="text-xs text-[#191716]/70 mt-1">{f.answer}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingFaq({ ...f })}
                      className="text-xs px-3 py-1.5 rounded-lg bg-white border border-[#191716]/15 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!confirm('Delete this FAQ?')) return;
                        await adminDeleteFaq(token, f.id);
                        await refreshAndSync('FAQ deleted');
                      }}
                      className="text-xs px-3 py-1.5 rounded-lg bg-white border border-red-200 text-red-600 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ==================== MODALS ==================== */}

      {/* Payment Screenshot Lightbox */}
      {proofPreviewUrl && (
        <Modal title="UPI Payment Screenshot" onClose={() => setProofPreviewUrl('')}>
          <div className="space-y-4">
            <img
              src={proofPreviewUrl}
              alt="Customer payment screenshot"
              className="w-full max-h-[65vh] object-contain rounded-2xl border border-[#191716]/10 bg-[#FAF6EE]"
            />
            <a
              href={proofPreviewUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] underline"
            >
              Open full image in new tab <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </Modal>
      )}

      {/* Order Edit/Create Modal */}
      {editingOrder && (
        <Modal
          title={editingOrder.id ? `Edit ${editingOrder.order_code}` : 'Create Manual Order'}
          onClose={() => setEditingOrder(null)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminUpsertOrder(token, editingOrder);
              setEditingOrder(null);
              await refreshAndSync('Order saved');
            }}
            className="space-y-3 text-sm"
          >
            <div className="grid sm:grid-cols-2 gap-3">
              <Field
                label="Customer Name *"
                required
                value={editingOrder.customer_name}
                onChange={(v) => setEditingOrder({ ...editingOrder, customer_name: v })}
              />
              <Field
                label="Phone *"
                required
                value={editingOrder.customer_phone}
                onChange={(v) => setEditingOrder({ ...editingOrder, customer_phone: v })}
              />
              <Field
                label="City *"
                required
                value={editingOrder.city}
                onChange={(v) => setEditingOrder({ ...editingOrder, city: v })}
              />
              <Field
                label="PIN Code *"
                required
                value={editingOrder.pincode}
                onChange={(v) => setEditingOrder({ ...editingOrder, pincode: v })}
              />
              <Field
                label="Pack Name"
                value={editingOrder.bundle_name}
                onChange={(v) => setEditingOrder({ ...editingOrder, bundle_name: v })}
              />
              <Field
                label="Size"
                value={editingOrder.size_label}
                onChange={(v) => setEditingOrder({ ...editingOrder, size_label: v })}
              />
              <div>
                <label className="block text-xs font-medium text-[#191716]/70 mb-1">
                  Payment Status
                </label>
                <select
                  value={editingOrder.payment_status}
                  onChange={(e) =>
                    setEditingOrder({ ...editingOrder, payment_status: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#191716]/20 bg-[#FAF6EE] px-3 py-2 text-sm"
                >
                  <option>Pending Verification</option>
                  <option>50% UPI Verified</option>
                  <option>Fully Paid</option>
                  <option>Rejected</option>
                  <option>Refunded</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#191716]/70 mb-1">
                  Order Status
                </label>
                <select
                  value={editingOrder.order_status}
                  onChange={(e) =>
                    setEditingOrder({ ...editingOrder, order_status: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#191716]/20 bg-[#FAF6EE] px-3 py-2 text-sm"
                >
                  <option>New Order</option>
                  <option>Song Synced</option>
                  <option>Dispatched</option>
                  <option>Delivered</option>
                  <option>Cancelled</option>
                </select>
              </div>
            </div>
            <Field
              label="Full Address *"
              required
              value={editingOrder.address}
              onChange={(v) => setEditingOrder({ ...editingOrder, address: v })}
            />
            <Field
              label="Linked Song / Spotify Link"
              value={editingOrder.song_title}
              onChange={(v) => setEditingOrder({ ...editingOrder, song_title: v })}
            />
            <Field
              label="UTR / Admin Notes"
              value={editingOrder.admin_notes}
              onChange={(v) => setEditingOrder({ ...editingOrder, admin_notes: v })}
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#191716] text-white py-3 text-sm font-semibold cursor-pointer"
            >
              Save Order
            </button>
          </form>
        </Modal>
      )}

      {/* User Account Modal */}
      {editingUser && (
        <Modal
          title={editingUser.id ? `Edit ${editingUser.unique_code}` : 'Create User Account'}
          onClose={() => setEditingUser(null)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminUpsertUser(token, editingUser);
              setEditingUser(null);
              await refreshAndSync('User account & share link saved');
            }}
            className="space-y-3 text-sm"
          >
            <div className="grid sm:grid-cols-2 gap-3">
              <Field
                label="10-Digit Mobile *"
                required
                value={editingUser.mobile}
                onChange={(v) => setEditingUser({ ...editingUser, mobile: v })}
              />
              <Field
                label={editingUser.id ? 'Reset 4-Digit PIN (optional)' : '4-Digit PIN (blank = last 4 of mobile)'}
                value={editingUser.pin || ''}
                onChange={(v) => setEditingUser({ ...editingUser, pin: v.replace(/\D/g, '').slice(0, 4) })}
              />
              <Field
                label="Display Name"
                value={editingUser.display_name || ''}
                onChange={(v) => setEditingUser({ ...editingUser, display_name: v })}
              />
              <Field
                label="Unique Code (blank = auto)"
                value={editingUser.unique_code || ''}
                onChange={(v) => setEditingUser({ ...editingUser, unique_code: v })}
              />
              <div>
                <label className="block text-xs font-medium text-[#191716]/70 mb-1">
                  Share Mode
                </label>
                <select
                  value={editingUser.template_mode || 'song'}
                  onChange={(e) =>
                    setEditingUser({ ...editingUser, template_mode: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#191716]/20 bg-[#FAF6EE] px-3 py-2 text-sm"
                >
                  <option value="single_link">Single Link Auto-Open</option>
                  <option value="song">Song Player</option>
                  <option value="voice_note">Voice Note</option>
                  <option value="photo_album">Photo / Album</option>
                  <option value="video">Video Player</option>
                  <option value="digital_id">Digital ID &amp; Links</option>
                  <option value="all_in_one">All-in-One Hub</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#191716]/70 mb-1">
                  Visual Theme
                </label>
                <select
                  value={editingUser.theme_id || 'afterglow'}
                  onChange={(e) => setEditingUser({ ...editingUser, theme_id: e.target.value })}
                  className="w-full rounded-xl border border-[#191716]/20 bg-[#FAF6EE] px-3 py-2 text-sm"
                >
                  <option value="afterglow">Afterglow Violet</option>
                  <option value="midnight">Midnight Vinyl</option>
                  <option value="rose">Rose Retro</option>
                  <option value="sand">Sand Minimal</option>
                </select>
              </div>
            </div>
            <Field
              label="Auto-Redirect Link (for Single Link mode)"
              value={editingUser.auto_redirect_url || ''}
              onChange={(v) => setEditingUser({ ...editingUser, auto_redirect_url: v })}
            />
            <Field
              label="Song Title"
              value={editingUser.song_title || ''}
              onChange={(v) => setEditingUser({ ...editingUser, song_title: v })}
            />
            <Field
              label="Spotify URL"
              value={editingUser.spotify_url || ''}
              onChange={(v) => setEditingUser({ ...editingUser, spotify_url: v })}
            />
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={editingUser.is_active !== false}
                onChange={(e) =>
                  setEditingUser({ ...editingUser, is_active: e.target.checked })
                }
                className="w-4 h-4 accent-[#5E33B8]"
              />
              Account Active
            </label>
            <button
              type="submit"
              className="w-full rounded-full bg-[#5E33B8] text-white py-3 text-sm font-semibold cursor-pointer"
            >
              Save User Account
            </button>
          </form>
        </Modal>
      )}

      {/* Bundle Modal */}
      {editingBundle && (
        <Modal
          title={editingBundle.id ? 'Edit Pack' : 'New Pack'}
          onClose={() => setEditingBundle(null)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminUpsertBundle(token, editingBundle);
              setEditingBundle(null);
              await refreshAndSync('Pack saved');
            }}
            className="space-y-3 text-sm"
          >
            <div className="grid sm:grid-cols-2 gap-3">
              <Field
                label="Name *"
                required
                value={editingBundle.name}
                onChange={(v) => setEditingBundle({ ...editingBundle, name: v })}
              />
              <Field
                label="Slug *"
                required
                value={editingBundle.slug}
                onChange={(v) => setEditingBundle({ ...editingBundle, slug: v })}
              />
              <Field
                label="Quantity"
                type="number"
                value={editingBundle.qty}
                onChange={(v) => setEditingBundle({ ...editingBundle, qty: v })}
              />
              <Field
                label="Badge"
                value={editingBundle.badge}
                onChange={(v) => setEditingBundle({ ...editingBundle, badge: v })}
              />
              <Field
                label="Offer Price (₹)"
                type="number"
                value={editingBundle.price}
                onChange={(v) => setEditingBundle({ ...editingBundle, price: v })}
              />
              <Field
                label="Compare At Price (₹)"
                type="number"
                value={editingBundle.compare_at}
                onChange={(v) => setEditingBundle({ ...editingBundle, compare_at: v })}
              />
              <Field
                label="50% Advance (₹)"
                type="number"
                value={editingBundle.advance}
                onChange={(v) => setEditingBundle({ ...editingBundle, advance: v })}
              />
              <Field
                label="50% COD (₹)"
                type="number"
                value={editingBundle.cod}
                onChange={(v) => setEditingBundle({ ...editingBundle, cod: v })}
              />
            </div>
            <Field
              label="Tagline"
              value={editingBundle.tagline}
              onChange={(v) => setEditingBundle({ ...editingBundle, tagline: v })}
            />
            <Field
              label="Save Label"
              value={editingBundle.save_text}
              onChange={(v) => setEditingBundle({ ...editingBundle, save_text: v })}
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#191716] text-white py-3 text-sm font-semibold cursor-pointer"
            >
              Save Pack
            </button>
          </form>
        </Modal>
      )}

      {/* Size Modal */}
      {editingSize && (
        <Modal
          title={editingSize.id ? `Edit Size ${editingSize.label}` : 'New Size'}
          onClose={() => setEditingSize(null)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminUpsertSize(token, editingSize);
              setEditingSize(null);
              await refreshAndSync('Size saved');
            }}
            className="space-y-3 text-sm"
          >
            <Field
              label="Size Label (e.g. L) *"
              required
              value={editingSize.label}
              onChange={(v) => setEditingSize({ ...editingSize, label: v })}
            />
            <Field
              label="Stock Count"
              type="number"
              value={editingSize.stock}
              onChange={(v) => setEditingSize({ ...editingSize, stock: v })}
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#191716] text-white py-3 text-sm font-semibold cursor-pointer"
            >
              Save Size
            </button>
          </form>
        </Modal>
      )}

      {/* Song Modal */}
      {editingSong && (
        <Modal
          title={editingSong.id ? 'Edit Song Preset' : 'New Song Preset'}
          onClose={() => setEditingSong(null)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminUpsertSong(token, editingSong);
              setEditingSong(null);
              await refreshAndSync('Song preset saved');
            }}
            className="space-y-3 text-sm"
          >
            <Field
              label="Title *"
              required
              value={editingSong.title}
              onChange={(v) => setEditingSong({ ...editingSong, title: v })}
            />
            <Field
              label="Artist *"
              required
              value={editingSong.artist}
              onChange={(v) => setEditingSong({ ...editingSong, artist: v })}
            />
            <Field
              label="Mood Tag *"
              required
              value={editingSong.mood}
              onChange={(v) => setEditingSong({ ...editingSong, mood: v })}
            />
            <Field
              label="Spotify URL"
              value={editingSong.spotify_url}
              onChange={(v) => setEditingSong({ ...editingSong, spotify_url: v })}
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#191716] text-white py-3 text-sm font-semibold cursor-pointer"
            >
              Save Song
            </button>
          </form>
        </Modal>
      )}

      {/* Review Modal */}
      {editingReview && (
        <Modal
          title={editingReview.id ? 'Edit Review' : 'New Review'}
          onClose={() => setEditingReview(null)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminUpsertReview(token, editingReview);
              setEditingReview(null);
              await refreshAndSync('Review saved');
            }}
            className="space-y-3 text-sm"
          >
            <div className="grid sm:grid-cols-2 gap-3">
              <Field
                label="Customer Name *"
                required
                value={editingReview.customer_name}
                onChange={(v) => setEditingReview({ ...editingReview, customer_name: v })}
              />
              <Field
                label="City *"
                required
                value={editingReview.city}
                onChange={(v) => setEditingReview({ ...editingReview, city: v })}
              />
            </div>
            <Field
              label="Linked Track Label"
              value={editingReview.linked_track}
              onChange={(v) => setEditingReview({ ...editingReview, linked_track: v })}
            />
            <div>
              <label className="block text-xs font-medium text-[#191716]/70 mb-1">Quote *</label>
              <textarea
                rows={3}
                required
                value={editingReview.quote}
                onChange={(e) => setEditingReview({ ...editingReview, quote: e.target.value })}
                className="w-full rounded-xl border border-[#191716]/20 bg-[#FAF6EE] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-[#191716] text-white py-3 text-sm font-semibold cursor-pointer"
            >
              Save Review
            </button>
          </form>
        </Modal>
      )}

      {/* FAQ Modal */}
      {editingFaq && (
        <Modal
          title={editingFaq.id ? 'Edit FAQ' : 'New FAQ'}
          onClose={() => setEditingFaq(null)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminUpsertFaq(token, editingFaq);
              setEditingFaq(null);
              await refreshAndSync('FAQ saved');
            }}
            className="space-y-3 text-sm"
          >
            <Field
              label="Question *"
              required
              value={editingFaq.question}
              onChange={(v) => setEditingFaq({ ...editingFaq, question: v })}
            />
            <div>
              <label className="block text-xs font-medium text-[#191716]/70 mb-1">Answer *</label>
              <textarea
                rows={4}
                required
                value={editingFaq.answer}
                onChange={(e) => setEditingFaq({ ...editingFaq, answer: e.target.value })}
                className="w-full rounded-xl border border-[#191716]/20 bg-[#FAF6EE] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-[#191716] text-white py-3 text-sm font-semibold cursor-pointer"
            >
              Save FAQ
            </button>
          </form>
        </Modal>
      )}

      {/* Genesis Claim Code Modal */}
      {editingGenesis && (
        <Modal
          title={editingGenesis.id ? `Edit ${editingGenesis.claim_code}` : 'New Genesis Claim Code'}
          onClose={() => setEditingGenesis(null)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminUpsertGenesisClaim(token, editingGenesis);
              setEditingGenesis(null);
              await refreshAndSync('Genesis claim code saved');
            }}
            className="space-y-3 text-sm"
          >
            <div className="grid sm:grid-cols-2 gap-3">
              <Field
                label="Secret Claim Code (blank = auto)"
                value={editingGenesis.claim_code || ''}
                onChange={(v) => setEditingGenesis({ ...editingGenesis, claim_code: v })}
              />
              <Field
                label="Edition Number"
                value={editingGenesis.edition_number || '001 / 100'}
                onChange={(v) => setEditingGenesis({ ...editingGenesis, edition_number: v })}
              />
              <div>
                <label className="block text-xs font-medium text-[#191716]/70 mb-1">
                  Artwork Design
                </label>
                <select
                  value={editingGenesis.artwork_slug || 'chrome_x'}
                  onChange={(e) =>
                    setEditingGenesis({ ...editingGenesis, artwork_slug: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#191716]/20 bg-[#FAF6EE] px-3 py-2 text-sm"
                >
                  <option value="chrome_x">CHROME X (Genesis 001)</option>
                  <option value="pulse_vinyl">CHROME VINYL</option>
                  <option value="prism_mono">AURA PRISM</option>
                  <option value="cyber_crest">LIQUID KNOT</option>
                </select>
              </div>
              <Field
                label="Owner Name (if claimed)"
                value={editingGenesis.owner_name || ''}
                onChange={(v) => setEditingGenesis({ ...editingGenesis, owner_name: v })}
              />
              <Field
                label="Owner Mobile"
                value={editingGenesis.owner_mobile || ''}
                onChange={(v) => setEditingGenesis({ ...editingGenesis, owner_mobile: v })}
              />
              <Field
                label="Owner City"
                value={editingGenesis.owner_city || ''}
                onChange={(v) => setEditingGenesis({ ...editingGenesis, owner_city: v })}
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editingGenesis.is_claimed)}
                onChange={(e) =>
                  setEditingGenesis({ ...editingGenesis, is_claimed: e.target.checked })
                }
                className="w-4 h-4 accent-[#5E33B8]"
              />
              Mark as Claimed
            </label>
            <button
              type="submit"
              className="w-full rounded-full bg-[#191716] text-white py-3 text-sm font-semibold cursor-pointer"
            >
              Save Claim Code
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function KpiCard({ label, value, sub, bg = 'bg-white' }) {
  return (
    <div className={`rounded-2xl border border-[#141218]/10 ${bg} p-4 sm:p-5 lux-card`}>
      <p className="text-xs text-[#141218]/70 font-semibold">{label}</p>
      <p className="font-serif text-2xl sm:text-3xl font-bold mt-1 text-[#141218]">{value}</p>
      <p className="text-[11px] text-[#141218]/55 mt-0.5">{sub}</p>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', required = false }) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#191716]/70 mb-1">{label}</label>
      <input
        type={type}
        step="any"
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-[#191716]/20 bg-[#FAF6EE] px-3 py-2 text-sm focus:outline-none focus:border-[#191716]"
      />
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl bg-white border border-[#191716]/12 p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
        <div className="flex items-center justify-between border-b border-[#191716]/10 pb-3">
          <h3 className="font-serif text-2xl font-semibold">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-[#191716]/15 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
