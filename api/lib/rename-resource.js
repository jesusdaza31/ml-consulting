const { supabaseAdmin } = require('./supabase');

/**
 * Updates `original_name` for a resource row in Supabase (`videos`, `images`, or `files`).
 */
async function renameResource({ table, id, originalName, notFoundMessage }) {
  const cleanName = String(originalName || '').trim();
  if (!cleanName) {
    return { status: 400, error: 'El nombre del recurso no puede estar vacío.' };
  }
  if (cleanName.length > 180) {
    return { status: 400, error: 'El nombre del recurso no puede superar los 180 caracteres.' };
  }

  const { data: existing, error: findErr } = await supabaseAdmin
    .from(table)
    .select('id')
    .eq('id', id)
    .maybeSingle();

  if (findErr) return { status: 500, error: findErr.message };
  if (!existing) return { status: 404, error: notFoundMessage || 'Recurso no encontrado' };

  const { data: updated, error: updateErr } = await supabaseAdmin
    .from(table)
    .update({ original_name: cleanName })
    .eq('id', id)
    .select('id, original_name')
    .single();

  if (updateErr) return { status: 500, error: updateErr.message };

  return {
    status: 200,
    data: {
      ok: true,
      id: updated.id,
      originalName: updated.original_name
    }
  };
}

module.exports = { renameResource };
