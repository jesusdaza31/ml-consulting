const handleLogin = require('./auth/login');
const handleRegister = require('./auth/register');
const handleLogout = require('./auth/logout');
const handleMe = require('./auth/me');
const handleMagicLink = require('./auth/magic-link');
const { supabaseAdmin } = require('./lib/supabase');

module.exports = async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname.replace('/api/auth', '') || '/';

  if (path === '/health') {
    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Method not allowed' });
    }
    try {
      const { error } = await supabaseAdmin.from('courses').select('id').limit(1);
      if (error) {
        return res.status(500).json({ ok: false, error: error.message });
      }
      return res.status(200).json({
        ok: true,
        db: 'connected',
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  }

  if (path === '/login') return handleLogin(req, res);
  if (path === '/register') return handleRegister(req, res);
  if (path === '/magic-link') return handleMagicLink(req, res);
  if (path === '/me') return handleMe(req, res);
  if (path === '/logout') return handleLogout(req, res);

  res.status(404).json({ error: 'Not found' });
};
