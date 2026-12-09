const { requireAuth, requireAdmin } = require('../../lib/auth');
const { supabaseAdmin } = require('../../lib/supabase');
const { renameResource } = require('../../lib/rename-resource');
const r2 = require('../../lib/r2');

module.exports = async (req, res) => {
  if (req.method !== 'DELETE' && req.method !== 'PUT') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const fileId = req.query.id;

  await requireAuth(req, res, async () => {
    await requireAdmin(req, res, async () => {
      if (req.method === 'PUT') {
        const result = await renameResource({
          table: 'files',
          id: fileId,
          originalName: req.body && req.body.originalName,
          notFoundMessage: 'Archivo no encontrado'
        });
        if (result.error) return res.status(result.status).json({ error: result.error });
        return res.json(result.data);
      }

      const { data: file, error } = await supabaseAdmin
        .from('files')
        .select('*')
        .eq('id', fileId)
        .maybeSingle();

      if (error) return res.status(500).json({ error: error.message });
      if (!file) return res.status(404).json({ error: 'Archivo no encontrado' });

      await supabaseAdmin.from('files').delete().eq('id', fileId);

      if (r2.isConfigured()) {
        await r2.deleteObject(file.key);
      }

      res.json({ ok: true });
    });
  });
};
