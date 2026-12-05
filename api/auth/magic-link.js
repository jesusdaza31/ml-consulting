const { supabaseAdmin } = require('../lib/supabase');
const { deriveNameFromEmail } = require('../lib/auth');
const { isSmtpConfigured, sendMagicLinkEmail } = require('../lib/mailer');

function getBaseUrl(req) {
  if (process.env.SITE_URL) {
    return process.env.SITE_URL.replace(/\/+$/, '');
  }
  const origin = req.headers.origin;
  if (origin) {
    return String(origin).replace(/\/+$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  return host ? `${proto}://${host}` : '';
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = req.body || {};
  const email = String(body.email || '').toLowerCase().trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: 'Ingresa un correo electrónico válido.' });
  }

  if (!isSmtpConfigured()) {
    return res.status(503).json({
      error: 'SMTP no configurado',
      fallback: true
    });
  }

  const baseUrl = getBaseUrl(req);
  const redirectTo = String(body.redirectTo || (baseUrl ? `${baseUrl}/login.html` : '/login.html'));
  const derivedName = deriveNameFromEmail(email);

  try {
    const { data, error } = await supabaseAdmin.auth.admin.generateLink({
      type: 'magiclink',
      email,
      options: {
        redirectTo,
        data: { name: derivedName }
      }
    });

    if (error || !data || !data.properties || !data.properties.action_link) {
      return res.status(400).json({
        error: (error && error.message) || 'No se pudo generar el enlace de acceso.'
      });
    }

    // Buscar si ya tiene nombre guardado en profiles para saludarlo por su nombre real
    let displayName = derivedName;
    if (data.user && data.user.id) {
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('name')
        .eq('id', data.user.id)
        .single();
      if (profile && profile.name && profile.name.trim() && profile.name.trim().toLowerCase() !== 'usuario') {
        displayName = profile.name.trim();
      }
    }

    const isLocal = !baseUrl || /localhost|127\.0\.0\.1/i.test(baseUrl);
    const logoUrl = isLocal
      ? 'https://ml-consulting-ashen.vercel.app/assets/logo.png'
      : `${baseUrl}/assets/logo.png`;

    await sendMagicLinkEmail({
      to: email,
      name: displayName,
      actionUrl: data.properties.action_link,
      logoUrl
    });

    return res.status(200).json({ ok: true, sentVia: 'smtp' });
  } catch (err) {
    console.error('Error enviando magic link:', err);
    return res.status(500).json({
      error: 'No se pudo enviar el correo de acceso. Inténtalo de nuevo.'
    });
  }
};
