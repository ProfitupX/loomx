import { supabase } from './supabase';
import {
  PRODUCT,
  UPI_CONFIG,
  BUNDLES,
  SIZES,
  SONG_PRESETS,
  REVIEWS,
  FAQS,
} from '../data/productData';

/**
 * Fetch live storefront catalog from Supabase with graceful fallback to local defaults.
 */
export async function fetchStorefrontData() {
  try {
    const [settingsRes, bundlesRes, sizesRes, songsRes, reviewsRes, faqsRes] =
      await Promise.all([
        supabase.from('product_settings').select('*').eq('id', 1).maybeSingle(),
        supabase
          .from('product_bundles')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true }),
        supabase
          .from('product_sizes')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true }),
        supabase
          .from('song_presets')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true }),
        supabase
          .from('reviews')
          .select('*')
          .eq('is_published', true)
          .order('created_at', { ascending: false }),
        supabase
          .from('faqs')
          .select('*')
          .eq('is_published', true)
          .order('sort_order', { ascending: true }),
      ]);

    if (settingsRes.error || bundlesRes.error || sizesRes.error) {
      return {
        isLiveDb: false,
        settings: {
          brand: PRODUCT.brand,
          product_name: PRODUCT.name,
          edition: PRODUCT.edition,
          subtitle: PRODUCT.subtitle,
          fabric: PRODUCT.fabric,
          offer_price: PRODUCT.offerPrice,
          real_price: PRODUCT.realPrice,
          upi_id: UPI_CONFIG.upiId,
          merchant_name: UPI_CONFIG.merchantName,
          is_drop_live: true,
        },
        bundles: BUNDLES,
        sizes: SIZES,
        songs: SONG_PRESETS,
        reviews: REVIEWS,
        faqs: FAQS,
      };
    }

    const rawBundles =
      bundlesRes.data && bundlesRes.data.length > 0
        ? bundlesRes.data.map((b) => ({
            id: b.slug || String(b.id),
            dbId: b.id,
            name: b.name,
            qty: Number(b.qty),
            badge: b.badge,
            tagline: b.tagline,
            price: Number(b.price),
            compareAt: Number(b.compare_at),
            advance: Number(b.advance),
            cod: Number(b.cod),
            saveText: b.save_text,
          }))
        : BUNDLES;

    // Guard against legacy pre-Persona DB rows (Spotify/999) until schema.sql is re-run
    const isLegacyBundles = rawBundles.some(
      (b) => b.id === 'solo' && (Number(b.price) === 999 || (b.tagline || '').toLowerCase().includes('spotify')),
    );
    const mappedBundles = isLegacyBundles ? BUNDLES : rawBundles;

    const mappedSizes =
      sizesRes.data && sizesRes.data.length > 0
        ? sizesRes.data.map((s) => ({
            dbId: s.id,
            label: s.label,
            stock: Number(s.stock),
            hot: Boolean(s.is_hot),
          }))
        : SIZES;

    const mappedSongs =
      songsRes.data && songsRes.data.length > 0 && !String(songsRes.data[0]?.title || '').includes('Kanimaa')
        ? songsRes.data.map((s) => ({
            id: s.slug || String(s.id),
            dbId: s.id,
            title: s.title,
            artist: s.artist,
            duration: s.duration,
            mood: s.mood,
            spotifyUrl: s.spotify_url,
            dedicationPlaceholder: s.dedication_placeholder,
          }))
        : SONG_PRESETS;

    const legacyRegex = /spotify|gsm|fabric|cotton|streetwear|playlist|kanimaa|manasilaayo|kavithaigala|cloth quality/i;

    const cleanDbReviews = (reviewsRes.data || [])
      .filter((r) => !legacyRegex.test(`${r.customer_name} ${r.quote} ${r.linked_track}`))
      .map((r) => ({
        dbId: r.id,
        name: r.customer_name,
        city: r.city,
        tag: r.tag,
        rating: Number(r.rating),
        quote: r.quote,
        track: r.linked_track,
      }));
    const mappedReviews = cleanDbReviews.length > 0 ? cleanDbReviews : REVIEWS;

    const cleanDbFaqs = (faqsRes.data || [])
      .filter((f) => !legacyRegex.test(`${f.question} ${f.answer}`))
      .map((f) => ({
        dbId: f.id,
        q: f.question,
        a: f.answer,
      }));
    const mappedFaqs = cleanDbFaqs.length > 0 ? cleanDbFaqs : FAQS;

    const dbSettings = settingsRes.data;
    const isLegacySettings =
      !dbSettings ||
      String(dbSettings.product_name || '').toLowerCase().includes('spotify') ||
      dbSettings.upi_id === '8015078755@paytm' ||
      Number(dbSettings.offer_price) === 999;

    const safeSettings = isLegacySettings
      ? {
          brand: PRODUCT.brand,
          product_name: PRODUCT.name,
          edition: PRODUCT.edition,
          subtitle: PRODUCT.subtitle,
          fabric: '',
          offer_price: PRODUCT.offerPrice,
          real_price: PRODUCT.realPrice,
          upi_id: UPI_CONFIG.upiId,
          merchant_name: UPI_CONFIG.merchantName,
          is_drop_live: dbSettings?.is_drop_live ?? true,
        }
      : {
          ...dbSettings,
          fabric: '',
          upi_id:
            !dbSettings.upi_id || dbSettings.upi_id === '8015078755@paytm'
              ? UPI_CONFIG.upiId
              : dbSettings.upi_id,
        };

    return {
      isLiveDb: true,
      settings: safeSettings,
      bundles: mappedBundles,
      sizes: mappedSizes,
      songs: mappedSongs,
      reviews: mappedReviews,
      faqs: mappedFaqs,
    };
  } catch {
    return {
      isLiveDb: false,
      settings: {
        brand: PRODUCT.brand,
        product_name: PRODUCT.name,
        edition: PRODUCT.edition,
        subtitle: PRODUCT.subtitle,
        fabric: PRODUCT.fabric,
        offer_price: PRODUCT.offerPrice,
        real_price: PRODUCT.realPrice,
        upi_id: UPI_CONFIG.upiId,
        merchant_name: UPI_CONFIG.merchantName,
        is_drop_live: true,
      },
      bundles: BUNDLES,
      sizes: SIZES,
      songs: SONG_PRESETS,
      reviews: REVIEWS,
      faqs: FAQS,
    };
  }
}

/**
 * Upload UPI payment screenshot to Supabase Storage ('payment-proofs') with clean fallback.
 */
export async function uploadPaymentScreenshot(file, fallbackDataUrl = '') {
  try {
    const ext = (file.name.split('.').pop() || 'png').replace(/[^a-zA-Z0-9]/g, '');
    const path = `proofs/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage
      .from('payment-proofs')
      .upload(path, file, { cacheControl: '3600', upsert: false });

    if (error) {
      return fallbackDataUrl;
    }

    const { data } = supabase.storage.from('payment-proofs').getPublicUrl(path);
    return data?.publicUrl || fallbackDataUrl;
  } catch {
    return fallbackDataUrl;
  }
}

/**
 * Save customer order into Supabase via secure RPC (create_customer_order).
 */
export async function submitCustomerOrder(orderPayload) {
  const { data, error } = await supabase.rpc('create_customer_order', {
    p_bundle_slug: orderPayload.bundleSlug,
    p_bundle_name: orderPayload.bundleName,
    p_qty: orderPayload.qty,
    p_size_label: orderPayload.sizeLabel,
    p_total_amount: orderPayload.totalAmount,
    p_advance_amount: orderPayload.advanceAmount,
    p_cod_amount: orderPayload.codAmount,
    p_song_title: orderPayload.songTitle,
    p_spotify_url: orderPayload.spotifyUrl,
    p_dedication_name: orderPayload.dedicationName,
    p_dedication_note: orderPayload.dedicationNote,
    p_customer_name: orderPayload.customerName,
    p_customer_phone: orderPayload.customerPhone,
    p_pincode: orderPayload.pincode,
    p_city: orderPayload.city,
    p_address: orderPayload.address,
    p_utr_ref: orderPayload.utrRef,
    p_payment_screenshot_url: orderPayload.paymentScreenshotUrl,
  });

  if (error) {
    throw error;
  }
  return data;
}

/* ============================================================================
 * ADMIN AUTH & FULL CRUD RPCs
 * ============================================================================ */

export async function adminLogin(password) {
  const { data, error } = await supabase.rpc('admin_login', {
    p_password: password,
  });
  if (error) throw new Error(error.message || 'Invalid password');
  return data;
}

export async function adminLogout(token) {
  if (!token) return;
  await supabase.rpc('admin_logout', { p_token: token });
}

export async function adminChangePassword(token, newPassword) {
  const { error } = await supabase.rpc('admin_change_password', {
    p_token: token,
    p_new_password: newPassword,
  });
  if (error) throw new Error(error.message);
}

export async function adminFetchAll(token) {
  const { data, error } = await supabase.rpc('admin_get_all_data', {
    p_token: token,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function adminUpsertOrder(token, order) {
  const { data, error } = await supabase.rpc('admin_upsert_order', {
    p_token: token,
    p_id: order.id ?? null,
    p_bundle_name: order.bundle_name,
    p_qty: Number(order.qty || 1),
    p_size_label: order.size_label,
    p_total_amount: Number(order.total_amount || 0),
    p_advance_amount: Number(order.advance_amount || 0),
    p_cod_amount: Number(order.cod_amount || 0),
    p_song_title: order.song_title || '',
    p_spotify_url: order.spotify_url || '',
    p_dedication_name: order.dedication_name || '',
    p_dedication_note: order.dedication_note || '',
    p_customer_name: order.customer_name,
    p_customer_phone: order.customer_phone,
    p_pincode: order.pincode,
    p_city: order.city,
    p_address: order.address,
    p_utr_ref: order.utr_ref || '',
    p_payment_screenshot_url: order.payment_screenshot_url || '',
    p_payment_status: order.payment_status,
    p_order_status: order.order_status,
    p_admin_notes: order.admin_notes || '',
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function adminDeleteOrder(token, id) {
  const { error } = await supabase.rpc('admin_delete_order', {
    p_token: token,
    p_id: id,
  });
  if (error) throw new Error(error.message);
}

export async function adminUpdateSettings(token, settings) {
  const { data, error } = await supabase.rpc('admin_update_settings', {
    p_token: token,
    p_product_name: settings.product_name,
    p_edition: settings.edition,
    p_subtitle: settings.subtitle,
    p_fabric: settings.fabric,
    p_offer_price: Number(settings.offer_price),
    p_real_price: Number(settings.real_price),
    p_upi_id: settings.upi_id,
    p_merchant_name: settings.merchant_name,
    p_is_drop_live: Boolean(settings.is_drop_live),
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function adminUpsertBundle(token, bundle) {
  const { data, error } = await supabase.rpc('admin_upsert_bundle', {
    p_token: token,
    p_id: bundle.id ?? null,
    p_slug: bundle.slug,
    p_name: bundle.name,
    p_qty: Number(bundle.qty),
    p_badge: bundle.badge || '',
    p_tagline: bundle.tagline || '',
    p_price: Number(bundle.price),
    p_compare_at: Number(bundle.compare_at),
    p_advance: Number(bundle.advance),
    p_cod: Number(bundle.cod),
    p_save_text: bundle.save_text || '',
    p_sort_order: Number(bundle.sort_order || 0),
    p_is_active: Boolean(bundle.is_active),
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function adminDeleteBundle(token, id) {
  const { error } = await supabase.rpc('admin_delete_bundle', {
    p_token: token,
    p_id: id,
  });
  if (error) throw new Error(error.message);
}

export async function adminUpsertSize(token, size) {
  const { data, error } = await supabase.rpc('admin_upsert_size', {
    p_token: token,
    p_id: size.id ?? null,
    p_label: size.label,
    p_stock: Number(size.stock),
    p_is_hot: Boolean(size.is_hot),
    p_sort_order: Number(size.sort_order || 0),
    p_is_active: Boolean(size.is_active),
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function adminDeleteSize(token, id) {
  const { error } = await supabase.rpc('admin_delete_size', {
    p_token: token,
    p_id: id,
  });
  if (error) throw new Error(error.message);
}

export async function adminUpsertSong(token, song) {
  const { data, error } = await supabase.rpc('admin_upsert_song', {
    p_token: token,
    p_id: song.id ?? null,
    p_slug: song.slug,
    p_title: song.title,
    p_artist: song.artist,
    p_duration: song.duration || '3:21',
    p_mood: song.mood,
    p_spotify_url: song.spotify_url || '',
    p_dedication_placeholder: song.dedication_placeholder || '',
    p_sort_order: Number(song.sort_order || 0),
    p_is_active: Boolean(song.is_active),
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function adminDeleteSong(token, id) {
  const { error } = await supabase.rpc('admin_delete_song', {
    p_token: token,
    p_id: id,
  });
  if (error) throw new Error(error.message);
}

export async function adminUpsertReview(token, review) {
  const { data, error } = await supabase.rpc('admin_upsert_review', {
    p_token: token,
    p_id: review.id ?? null,
    p_customer_name: review.customer_name,
    p_city: review.city,
    p_tag: review.tag || 'Verified Drop',
    p_rating: Number(review.rating || 5),
    p_quote: review.quote,
    p_linked_track: review.linked_track || '',
    p_is_published: Boolean(review.is_published),
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function adminDeleteReview(token, id) {
  const { error } = await supabase.rpc('admin_delete_review', {
    p_token: token,
    p_id: id,
  });
  if (error) throw new Error(error.message);
}

export async function adminUpsertFaq(token, faq) {
  const { data, error } = await supabase.rpc('admin_upsert_faq', {
    p_token: token,
    p_id: faq.id ?? null,
    p_question: faq.question,
    p_answer: faq.answer,
    p_sort_order: Number(faq.sort_order || 0),
    p_is_published: Boolean(faq.is_published),
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function adminDeleteFaq(token, id) {
  const { error } = await supabase.rpc('admin_delete_faq', {
    p_token: token,
    p_id: id,
  });
  if (error) throw new Error(error.message);
}

/* ============================================================================
 * USER ACCOUNT AUTH, MEDIA UPLOAD & PUBLIC VIEWER APIs
 * ============================================================================ */

export async function uploadUserMedia(file, folder = 'general', fallbackDataUrl = '') {
  try {
    const ext = (file.name?.split('.').pop() || 'bin').replace(/[^a-zA-Z0-9]/g, '');
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage
      .from('user-media')
      .upload(path, file, { cacheControl: '3600', upsert: false });

    if (error) {
      return fallbackDataUrl;
    }

    const { data } = supabase.storage.from('user-media').getPublicUrl(path);
    return data?.publicUrl || fallbackDataUrl;
  } catch {
    return fallbackDataUrl;
  }
}

export async function userRegister(mobile, pin, displayName = '') {
  const { data, error } = await supabase.rpc('user_register', {
    p_mobile: mobile,
    p_pin: pin,
    p_display_name: displayName,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function userLogin(mobile, pin) {
  const { data, error } = await supabase.rpc('user_login', {
    p_mobile: mobile,
    p_pin: pin,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function userLogout(token) {
  if (!token) return;
  await supabase.rpc('user_logout', { p_token: token });
}

export async function userGetMyProfile(token) {
  const { data, error } = await supabase.rpc('user_get_my_profile', {
    p_token: token,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function userUpdateMyProfile(token, payload, newPin = '') {
  const { data, error } = await supabase.rpc('user_update_my_profile', {
    p_token: token,
    p_payload: payload,
    p_new_pin: newPin,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function fetchPublicUserProfile(code, recordView = true) {
  const { data, error } = await supabase.rpc('get_public_user_profile', {
    p_code: code,
    p_record_view: recordView,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function adminUpsertUser(token, user) {
  const { data, error } = await supabase.rpc('admin_upsert_user', {
    p_token: token,
    p_id: user.id ?? null,
    p_mobile: user.mobile || '',
    p_pin: user.pin || '',
    p_unique_code: user.unique_code || '',
    p_display_name: user.display_name || '',
    p_tagline: user.tagline || '',
    p_template_mode: user.template_mode || 'song',
    p_theme_id: user.theme_id || 'afterglow',
    p_auto_redirect_url: user.auto_redirect_url || '',
    p_song_title: user.song_title || '',
    p_spotify_url: user.spotify_url || '',
    p_is_active: user.is_active !== false,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function adminDeleteUser(token, id) {
  const { error } = await supabase.rpc('admin_delete_user', {
    p_token: token,
    p_id: id,
  });
  if (error) throw new Error(error.message);
}

export async function adminEnsureOrderAccounts(token) {
  const { data, error } = await supabase.rpc('admin_ensure_order_accounts', {
    p_token: token,
  });
  if (error) throw new Error(error.message);
  return data;
}

// ============================================================================
// GENESIS 001 AR ARTIFACT & OWNERSHIP VERIFICATION RPCs
// ============================================================================

export async function verifyGenesisCode(claimCode) {
  const { data, error } = await supabase.rpc('verify_genesis_code', {
    p_claim_code: claimCode,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function claimGenesisArtifact({ claimCode, ownerName, ownerMobile = '', ownerCity = '' }) {
  const { data, error } = await supabase.rpc('claim_genesis_artifact', {
    p_claim_code: claimCode,
    p_owner_name: ownerName,
    p_owner_mobile: ownerMobile,
    p_owner_city: ownerCity,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function adminListGenesisClaims(token) {
  const { data, error } = await supabase.rpc('admin_list_genesis_claims', {
    p_token: token,
  });
  if (error) throw new Error(error.message);
  return data || [];
}

export async function adminUpsertGenesisClaim(token, claim) {
  const { data, error } = await supabase.rpc('admin_upsert_genesis_claim', {
    p_token: token,
    p_id: claim.id ?? null,
    p_claim_code: claim.claim_code || '',
    p_edition_number: claim.edition_number || '001 / 100',
    p_collection_name: claim.collection_name || 'GENESIS 001',
    p_artwork_slug: claim.artwork_slug || 'chrome_x',
    p_owner_name: claim.owner_name || '',
    p_owner_mobile: claim.owner_mobile || '',
    p_owner_city: claim.owner_city || '',
    p_is_claimed: Boolean(claim.is_claimed),
    p_is_active: claim.is_active !== false,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function adminDeleteGenesisClaim(token, id) {
  const { error } = await supabase.rpc('admin_delete_genesis_claim', {
    p_token: token,
    p_id: id,
  });
  if (error) throw new Error(error.message);
}
