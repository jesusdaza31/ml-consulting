/* =============================================
   ML CONSULTING — google-reviews.js
   Cliente para Google Places API (New) con caché
   para sincronizar reseñas reales de Google.
   ============================================= */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DEFAULT_REVIEW_URL = 'https://share.google/4KZn5J8nzcc12GV5r';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 horas
const CACHE_FILE = process.env.VERCEL
  ? path.join('/tmp', 'ml-consulting-data', 'google-reviews-cache.json')
  : path.join(__dirname, 'data', 'google-reviews-cache.json');

let memoryCache = null;

function getConfig() {
  const apiKey = (process.env.GOOGLE_PLACES_API_KEY || '').trim();
  const placeId = (process.env.GOOGLE_PLACE_ID || '').trim();
  const customReviewUrl = (process.env.GOOGLE_REVIEW_URL || '').trim();
  const writeReviewUrl = placeId
    ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`
    : (customReviewUrl || DEFAULT_REVIEW_URL);

  return {
    apiKey,
    placeId,
    configured: Boolean(apiKey && placeId),
    writeReviewUrl,
    shareUrl: customReviewUrl || DEFAULT_REVIEW_URL
  };
}

function readCacheFromDisk() {
  try {
    if (!fs.existsSync(CACHE_FILE)) return null;
    const raw = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    return raw && typeof raw === 'object' ? raw : null;
  } catch (e) {
    return null;
  }
}

function writeCacheToDisk(payload) {
  try {
    const dir = path.dirname(CACHE_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const tmp = CACHE_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(payload, null, 2), 'utf8');
    fs.renameSync(tmp, CACHE_FILE);
  } catch (e) {
    // En entornos read-only (ej. Vercel serverless) ignorar escritura en disco
  }
}

function getCachedData() {
  if (memoryCache) return memoryCache;
  const disk = readCacheFromDisk();
  if (disk) {
    memoryCache = disk;
    return disk;
  }
  return null;
}

function isCacheFresh(cached) {
  if (!cached || !cached.fetchedAt) return false;
  return (Date.now() - cached.fetchedAt) < CACHE_TTL_MS;
}

function normalizeGoogleReview(review, placeId) {
  const author = review.authorAttribution || {};
  const name = String(author.displayName || 'Cliente de Google').trim().slice(0, 80);
  const content = String(
    (review.text && review.text.text) ||
    (review.originalText && review.originalText.text) ||
    ''
  ).trim();

  if (!content) return null;

  const rawId = review.name || `${placeId}:${name}:${review.publishTime || ''}`;
  const externalId = 'google_' + crypto.createHash('sha1').update(String(rawId)).digest('hex').slice(0, 20);
  const rating = Math.max(1, Math.min(5, parseInt(review.rating, 10) || 5));

  return {
    externalId,
    name,
    service: 'Reseña de Google',
    content: content.slice(0, 600),
    rating,
    status: 'approved',
    featured: true,
    source: 'google',
    authorPhotoUrl: author.photoUri || null,
    authorUrl: author.uri || null,
    createdAt: review.publishTime || new Date().toISOString()
  };
}

async function fetchGooglePlaceReviews({ force = false } = {}) {
  const cfg = getConfig();
  const cached = getCachedData();

  if (!cfg.configured) {
    return {
      configured: false,
      fromCache: false,
      reviews: [],
      summary: {
        configured: false,
        rating: cached?.summary?.rating ?? null,
        userRatingCount: cached?.summary?.userRatingCount ?? null,
        writeReviewUrl: cfg.writeReviewUrl,
        shareUrl: cfg.shareUrl,
        lastSyncedAt: cached?.fetchedAt ? new Date(cached.fetchedAt).toISOString() : null
      }
    };
  }

  if (!force && isCacheFresh(cached)) {
    return {
      configured: true,
      fromCache: true,
      reviews: cached.reviews || [],
      summary: {
        ...cached.summary,
        configured: true,
        writeReviewUrl: cfg.writeReviewUrl,
        shareUrl: cfg.shareUrl,
        lastSyncedAt: new Date(cached.fetchedAt).toISOString()
      }
    };
  }

  const endpoint = `https://places.googleapis.com/v1/places/${encodeURIComponent(cfg.placeId)}?languageCode=es`;
  const response = await fetch(endpoint, {
    method: 'GET',
    headers: {
      'X-Goog-Api-Key': cfg.apiKey,
      'X-Goog-FieldMask': 'id,displayName,rating,userRatingCount,googleMapsUri,reviews'
    }
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Google Places API error (${response.status}): ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  const rawReviews = Array.isArray(data.reviews) ? data.reviews : [];
  const reviews = rawReviews
    .map(r => normalizeGoogleReview(r, cfg.placeId))
    .filter(Boolean);

  const summary = {
    configured: true,
    placeName: data.displayName?.text || 'ML Consulting Services',
    rating: typeof data.rating === 'number' ? data.rating : null,
    userRatingCount: typeof data.userRatingCount === 'number' ? data.userRatingCount : null,
    googleMapsUri: data.googleMapsUri || cfg.shareUrl,
    writeReviewUrl: cfg.writeReviewUrl,
    shareUrl: cfg.shareUrl,
    lastSyncedAt: new Date().toISOString()
  };

  const cachePayload = {
    fetchedAt: Date.now(),
    summary,
    reviews
  };

  memoryCache = cachePayload;
  writeCacheToDisk(cachePayload);

  return {
    configured: true,
    fromCache: false,
    reviews,
    summary
  };
}

function getGoogleSummary() {
  const cfg = getConfig();
  const cached = getCachedData();
  return {
    configured: cfg.configured,
    rating: cached?.summary?.rating ?? null,
    userRatingCount: cached?.summary?.userRatingCount ?? null,
    googleMapsUri: cached?.summary?.googleMapsUri || cfg.shareUrl,
    writeReviewUrl: cfg.writeReviewUrl,
    shareUrl: cfg.shareUrl,
    lastSyncedAt: cached?.fetchedAt ? new Date(cached.fetchedAt).toISOString() : null
  };
}

module.exports = {
  getConfig,
  fetchGooglePlaceReviews,
  getGoogleSummary,
  normalizeGoogleReview,
  DEFAULT_REVIEW_URL
};
