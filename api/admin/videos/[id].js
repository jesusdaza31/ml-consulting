const { requireAuth, requireAdmin } = require('../../lib/auth');
const { supabaseAdmin } = require('../../lib/supabase');
const { renameResource } = require('../../lib/rename-resource');
const r2 = require('../../lib/r2');

module.exports = async (req, res) => {
  if (req.method !== 'DELETE' && req.method !== 'PUT') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const videoId = req.query.id;

  await requireAuth(req, res, async () => {
    await requireAdmin(req, res, async () => {
      if (req.method === 'PUT') {
        const result = await renameResource({
          table: 'videos',
          id: videoId,
          originalName: req.body && req.body.originalName,
          notFoundMessage: 'Video no encontrado'
        });
        if (result.error) return res.status(result.status).json({ error: result.error });
        return res.json(result.data);
      }

      const { data: video, error } = await supabaseAdmin
        .from('videos')
        .select('*')
        .eq('id', videoId)
        .maybeSingle();

      if (error) return res.status(500).json({ error: error.message });
      if (!video) return res.status(404).json({ error: 'Video no encontrado' });

      await supabaseAdmin.from('videos').delete().eq('id', videoId);

      if (r2.isConfigured()) {
        await r2.deleteObject(video.key);
      }

      res.json({ ok: true });
    });
  });
};
