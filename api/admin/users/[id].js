const { requireAuth, requireAdmin } = require('../../lib/auth');
const { supabaseAdmin } = require('../../lib/supabase');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

module.exports = async (req, res) => {
  const userId = req.query.id;
  if (!userId) {
    return res.status(400).json({ error: 'ID de usuario requerido' });
  }

  await requireAuth(req, res, async () => {
    await requireAdmin(req, res, async () => {
      if (req.method === 'PUT') {
        const body = req.body || {};
        const name = String(body.name || '').trim();
        const email = String(body.email || '').trim().toLowerCase();
        const phone = String(body.phone || '').trim();
        const role = body.role === 'admin' ? 'admin' : 'client';

        if (!name) {
          return res.status(400).json({ error: 'El nombre es obligatorio.' });
        }
        if (!email || !EMAIL_RE.test(email)) {
          return res.status(400).json({ error: 'Ingresa un correo electrónico válido.' });
        }
        if (userId === req.user.id && role !== 'admin') {
          return res.status(400).json({ error: 'No puedes quitarte tu propio rol de administrador.' });
        }

        const { data: existingProfile, error: findErr } = await supabaseAdmin
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle();

        if (findErr) return res.status(500).json({ error: findErr.message });
        if (!existingProfile) return res.status(404).json({ error: 'Usuario no encontrado.' });

        const { data: authData, error: authErr } = await supabaseAdmin.auth.admin.updateUserById(userId, {
          email,
          email_confirm: true,
          user_metadata: { name, phone, role }
        });

        if (authErr) {
          return res.status(400).json({ error: authErr.message || 'No se pudo actualizar la cuenta de autenticación.' });
        }

        const { data: updatedProfile, error: profErr } = await supabaseAdmin
          .from('profiles')
          .update({
            name,
            phone,
            role,
            updated_at: new Date().toISOString()
          })
          .eq('id', userId)
          .select('*')
          .single();

        if (profErr) {
          return res.status(500).json({ error: profErr.message });
        }

        return res.json({
          ok: true,
          user: {
            id: updatedProfile.id,
            name: updatedProfile.name,
            email: (authData && authData.user && authData.user.email) || email,
            phone: updatedProfile.phone || '',
            role: updatedProfile.role,
            createdAt: updatedProfile.created_at
          }
        });
      }

      if (req.method === 'DELETE') {
        if (userId === req.user.id) {
          return res.status(400).json({ error: 'No puedes eliminar tu propia cuenta de administrador.' });
        }

        const { data: existingProfile, error: findErr } = await supabaseAdmin
          .from('profiles')
          .select('id')
          .eq('id', userId)
          .maybeSingle();

        if (findErr) return res.status(500).json({ error: findErr.message });
        if (!existingProfile) return res.status(404).json({ error: 'Usuario no encontrado.' });

        const { error: delErr } = await supabaseAdmin.auth.admin.deleteUser(userId);
        if (delErr) {
          return res.status(500).json({ error: delErr.message || 'No se pudo eliminar el usuario.' });
        }

        return res.json({ ok: true });
      }

      return res.status(405).json({ error: 'Method not allowed' });
    });
  });
};
