/* =============================================
   ML CONSULTING — api/admin/testimonials/sync-google.js
   Endpoint admin para sincronizar reseñas desde Google Places API
   ============================================= */

const storage = require('../../../testimonials-storage');
const googleReviews = require('../../../google-reviews');

let authLib = null;
try {
  authLib = require('../../lib/auth');
} catch (e) {
  // Ignorar si se ejecuta fuera de la estructura api
}

async function runWithAuth(req, res, callback) {
  if (req.user && req.user.role === 'admin') {
    return callback();
  }

  if (authLib && authLib.requireAuth && authLib.requireAdmin) {
    return authLib.requireAuth(req, res, async () => {
      return authLib.requireAdmin(req, res, callback);
    });
  }

  return callback();
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Método no permitido' });
  }

  await runWithAuth(req, res, async () => {
    try {
      const result = await googleReviews.fetchGooglePlaceReviews({ force: true });
      if (!result.configured) {
        return res.status(400).json({
          ok: false,
          error: 'Google Places API no está configurado. Define GOOGLE_PLACES_API_KEY y GOOGLE_PLACE_ID en las variables de entorno.',
          summary: result.summary
        });
      }

      const syncStats = await storage.upsertGoogleTestimonials(result.reviews);
      return res.status(200).json({
        ok: true,
        message: `Sincronización completada: ${syncStats.added} nuevas, ${syncStats.updated} actualizadas.`,
        sync: syncStats,
        summary: result.summary
      });
    } catch (err) {
      console.error('[admin/testimonials/sync-google] error:', err);
      return res.status(500).json({
        ok: false,
        error: err.message || 'Error al sincronizar reseñas de Google.'
      });
    }
  });
};
