const { supabaseAdmin } = require('./supabase');

function deriveNameFromEmail(email) {
  const local = String(email || '').split('@')[0].trim();
  if (!local) return 'Usuario';
  const cleaned = local
    .replace(/[._-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 'Usuario';
  return cleaned
    .split(' ')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function resolveUserName(user, profile) {
  const profileName = profile && typeof profile.name === 'string' ? profile.name.trim() : '';
  if (profileName && profileName.toLowerCase() !== 'usuario') return profileName;
  const meta = (user && user.user_metadata) || {};
  const metaName = String(meta.name || meta.full_name || '').trim();
  if (metaName && metaName.toLowerCase() !== 'usuario') return metaName;
  return deriveNameFromEmail(user && user.email);
}

// Verificar token de Supabase y retornar usuario
async function getUserFromToken(req) {
  // 1. Header Authorization (peticiones fetch/XHR)
  let token = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  }

  // 2. Fallback: query parameter ?token= (recursos multimedia: <img>, <video>, <iframe>)
  if (!token && req.query && req.query.token) {
    token = String(req.query.token);
  }

  if (!token) return null;

  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

  if (error || !user) {
    return null;
  }

  return user;
}

// Middleware: requerir autenticación (y asegurar que exista perfil con nombre)
async function requireAuth(req, res, next) {
  const user = await getUserFromToken(req);
  if (!user) {
    return res.status(401).json({ error: 'No autenticado' });
  }

  let { data: profile, error } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error || !profile) {
    // Auto-crear perfil si el usuario entró por Magic Link / OAuth sin fila en profiles
    const fallbackName = resolveUserName(user, null);
    const fallbackPhone = String((user.user_metadata && user.user_metadata.phone) || user.phone || '').trim();
    const { data: created, error: upsertError } = await supabaseAdmin
      .from('profiles')
      .upsert(
        {
          id: user.id,
          name: fallbackName,
          phone: fallbackPhone,
          role: 'client'
        },
        { onConflict: 'id' }
      )
      .select('*')
      .single();

    if (upsertError || !created) {
      return res.status(401).json({ error: 'Perfil no encontrado' });
    }
    profile = created;
  } else if (!profile.name || !String(profile.name).trim()) {
    // Reparar perfil existente si tiene nombre vacío
    const fallbackName = resolveUserName(user, null);
    const { data: updated } = await supabaseAdmin
      .from('profiles')
      .update({ name: fallbackName })
      .eq('id', user.id)
      .select('*')
      .single();
    if (updated) {
      profile = updated;
    } else {
      profile.name = fallbackName;
    }
  }

  req.user = user;
  req.profile = profile;
  next();
}

// Middleware: requerir rol admin
function requireAdmin(req, res, next) {
  if (req.profile.role !== 'admin') {
    return res.status(403).json({ error: 'Acceso restringido' });
  }
  next();
}

module.exports = {
  deriveNameFromEmail,
  resolveUserName,
  getUserFromToken,
  requireAuth,
  requireAdmin
};
