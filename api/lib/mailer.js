const crypto = require('crypto');
const net = require('net');
const tls = require('tls');

let nodemailer = null;
try {
  nodemailer = require('nodemailer');
} catch (_) {
  nodemailer = null;
}

const DEFAULT_PUBLIC_LOGO = 'https://ml-consulting-ashen.vercel.app/assets/logo.png';

function wrapBase64(b64) {
  return String(b64 || '').replace(/.{1,76}/g, '$&\r\n').trimEnd();
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildMagicLinkHtml({ name, actionUrl, logoUrl }) {
  const safeName = escapeHtml(name || 'cliente');
  const safeUrl = escapeHtml(actionUrl);
  const safeLogo = escapeHtml(logoUrl || DEFAULT_PUBLIC_LOGO);

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Tu enlace de acceso — ML Consulting Services</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF8F5;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#343434;-webkit-font-smoothing:antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FAF8F5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background-color:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #EAE2D9;box-shadow:0 12px 32px rgba(63,18,32,0.08);">
          <tr>
            <td style="height:6px;background:linear-gradient(90deg,#6A2035 0%,#C8A76B 100%);background-color:#6A2035;font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <tr>
            <td align="center" style="padding:32px 32px 22px;border-bottom:1px solid #F2ECE4;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:0 auto 14px;">
                <tr>
                  <td align="center" valign="middle" width="84" height="84"
                      style="width:84px;height:84px;border-radius:50%;background-color:#FAF8F5;border:2px solid #C8A76B;text-align:center;vertical-align:middle;padding:10px;">
                    <img src="${safeLogo}" alt="ML Consulting Services" width="60" height="60"
                         style="display:block;width:60px;height:60px;object-fit:contain;margin:0 auto;border:0;outline:none;">
                  </td>
                </tr>
              </table>
              <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:700;color:#3F1220;letter-spacing:0.3px;">
                ML Consulting <span style="color:#A8813C;font-style:italic;font-weight:600;">Services</span>
              </h1>
              <p style="margin:6px 0 0;font-size:12px;text-transform:uppercase;letter-spacing:1.4px;color:#8A7E78;font-weight:600;">
                Acceso a tu cuenta
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:32px 32px 28px;">
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#343434;">
                Hola <strong>${safeName}</strong>,
              </p>
              <p style="margin:0 0 24px;font-size:15px;line-height:1.65;color:#57504C;">
                Recibimos una solicitud para iniciar sesión en <strong>ML Consulting Services</strong> sin usar contraseña.
                Haz clic en el siguiente botón para acceder directamente a tu cuenta y tus cursos:
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center" style="padding:8px 0 26px;">
                    <a href="${safeUrl}" target="_blank" rel="noopener noreferrer"
                       style="display:inline-block;background-color:#6A2035;color:#FFFFFF;text-decoration:none;font-size:15px;font-weight:700;padding:15px 34px;border-radius:50px;letter-spacing:0.3px;">
                      Iniciar sesión ahora &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FAF8F5;border:1px solid #EFE8DF;border-radius:10px;">
                <tr>
                  <td align="center" style="padding:14px 16px;">
                    <p style="margin:0;font-size:13px;line-height:1.5;color:#6B6460;">
                      ¿Problemas con el botón?
                      <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="color:#6A2035;font-weight:600;text-decoration:underline;">
                        Haz clic aquí para acceder
                      </a>
                    </p>
                  </td>
                </tr>
              </table>

              <p style="margin:22px 0 0;font-size:13px;line-height:1.5;color:#8A7E78;">
                Este enlace es personal y expira automáticamente por tu seguridad. Si no solicitaste este correo, puedes ignorarlo.
              </p>
            </td>
          </tr>

          <tr>
            <td align="center" style="padding:20px 32px;background-color:#F7F3EE;border-top:1px solid #EFE8DF;">
              <p style="margin:0;font-size:12px;color:#8A7E78;">
                &copy; ${new Date().getFullYear()} ML Consulting Services LLC &middot; Todos los derechos reservados
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function getPrimarySmtpConfig() {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  const host = String(process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE === 'true'
    : port === 465;
  const user = String(process.env.SMTP_USER).trim();
  const pass = String(process.env.SMTP_PASS).replace(/\s+/g, '');
  const fromEmail = String(process.env.SMTP_FROM || user).trim();
  const fromName = String(process.env.SMTP_FROM_NAME || 'ML Consulting Services').trim();
  return { host, port, secure, user, pass, fromEmail, fromName };
}

function getFallbackSmtpConfig() {
  if (!process.env.FALLBACK_SMTP_USER || !process.env.FALLBACK_SMTP_PASS) return null;
  const host = String(process.env.FALLBACK_SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.FALLBACK_SMTP_PORT || 465);
  const secure = process.env.FALLBACK_SMTP_SECURE
    ? process.env.FALLBACK_SMTP_SECURE === 'true'
    : port === 465;
  const user = String(process.env.FALLBACK_SMTP_USER).trim();
  const pass = String(process.env.FALLBACK_SMTP_PASS).replace(/\s+/g, '');
  const fromEmail = String(process.env.FALLBACK_SMTP_FROM || user).trim();
  const fromName = String(process.env.SMTP_FROM_NAME || 'ML Consulting Services').trim();
  return { host, port, secure, user, pass, fromEmail, fromName };
}

function isSmtpConfigured() {
  return Boolean(getPrimarySmtpConfig() || getFallbackSmtpConfig());
}

function sendViaNativeSmtp({ host, port, secure, user, pass, from, fromEmail, to, subject, text, html }) {
  return new Promise((resolve, reject) => {
    const altBoundary = 'ml_alt_' + Date.now().toString(36) + '_' + crypto.randomBytes(4).toString('hex');
    const domain = (fromEmail.split('@')[1] || 'gmail.com').trim();
    const messageId = `<${crypto.randomUUID()}@${domain}>`;

    const headers = [
      `Date: ${new Date().toUTCString()}`,
      `From: ${from}`,
      `Reply-To: ${fromEmail}`,
      `To: ${to}`,
      `Subject: =?UTF-8?B?${Buffer.from(subject, 'utf8').toString('base64')}?=`,
      `Message-ID: ${messageId}`,
      'MIME-Version: 1.0',
      `Content-Type: multipart/alternative; boundary="${altBoundary}"`
    ];

    const bodyLines = [
      `--${altBoundary}`,
      'Content-Type: text/plain; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      wrapBase64(Buffer.from(text, 'utf8').toString('base64')),
      '',
      `--${altBoundary}`,
      'Content-Type: text/html; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      wrapBase64(Buffer.from(html, 'utf8').toString('base64')),
      '',
      `--${altBoundary}--`
    ];

    const rawMessage = [...headers, '', ...bodyLines, '.'].join('\r\n');

    let buffer = '';
    let step = secure ? 'CONNECT_TLS' : 'CONNECT_PLAIN';
    let activeSocket = null;

    const sendLine = line => activeSocket.write(line + '\r\n');

    const attachHandlers = sock => {
      activeSocket = sock;
      sock.setEncoding('utf8');

      sock.on('data', chunk => {
        buffer += chunk;
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line || /^\d{3}-/.test(line)) continue;
          const code = parseInt(line.slice(0, 3), 10);
          if (code >= 400) {
            sock.destroy();
            return reject(new Error(`SMTP error ${code}: ${line}`));
          }

          if (step === 'CONNECT_PLAIN' && code === 220) {
            step = 'EHLO_PLAIN';
            sendLine(`EHLO ${domain}`);
          } else if (step === 'EHLO_PLAIN' && code === 250) {
            step = 'STARTTLS';
            sendLine('STARTTLS');
          } else if (step === 'STARTTLS' && code === 220) {
            step = 'EHLO_TLS';
            buffer = '';
            sock.removeAllListeners('data');
            sock.removeAllListeners('error');
            const tlsSock = tls.connect({ socket: sock, servername: host }, () => {
              sendLine(`EHLO ${domain}`);
            });
            attachHandlers(tlsSock);
            return;
          } else if (step === 'CONNECT_TLS' && code === 220) {
            step = 'EHLO_TLS';
            sendLine(`EHLO ${domain}`);
          } else if (step === 'EHLO_TLS' && code === 250) {
            step = 'AUTH';
            sendLine('AUTH LOGIN');
          } else if (step === 'AUTH' && code === 334) {
            step = 'USER';
            sendLine(Buffer.from(user, 'utf8').toString('base64'));
          } else if (step === 'USER' && code === 334) {
            step = 'PASS';
            sendLine(Buffer.from(pass, 'utf8').toString('base64'));
          } else if (step === 'PASS' && code === 235) {
            step = 'MAIL_FROM';
            sendLine(`MAIL FROM:<${fromEmail}>`);
          } else if (step === 'MAIL_FROM' && code === 250) {
            step = 'RCPT_TO';
            sendLine(`RCPT TO:<${to}>`);
          } else if (step === 'RCPT_TO' && (code === 250 || code === 251)) {
            step = 'DATA';
            sendLine('DATA');
          } else if (step === 'DATA' && code === 354) {
            step = 'BODY';
            sendLine(rawMessage);
          } else if (step === 'BODY' && code === 250) {
            step = 'QUIT';
            sendLine('QUIT');
            sock.end();
            return resolve();
          }
        }
      });

      sock.on('error', reject);
    };

    const initialSocket = secure
      ? tls.connect({ host, port, servername: host })
      : net.connect({ host, port });

    attachHandlers(initialSocket);
  });
}

async function sendWithConfig(cfg, { to, subject, text, html }) {
  const from = `"${cfg.fromName}" <${cfg.fromEmail}>`;
  if (nodemailer) {
    const transporter = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      auth: { user: cfg.user, pass: cfg.pass }
    });
    await transporter.sendMail({
      from,
      replyTo: cfg.fromEmail,
      to,
      subject,
      text,
      html
    });
    return;
  }

  await sendViaNativeSmtp({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    user: cfg.user,
    pass: cfg.pass,
    from,
    fromEmail: cfg.fromEmail,
    to,
    subject,
    text,
    html
  });
}

async function sendMagicLinkEmail({ to, name, actionUrl, logoUrl }) {
  const primary = getPrimarySmtpConfig();
  const fallback = getFallbackSmtpConfig();

  if (!primary && !fallback) {
    throw new Error('SMTP_NOT_CONFIGURED');
  }

  const subject = 'Tu enlace de acceso — ML Consulting Services';
  const html = buildMagicLinkHtml({ name, actionUrl, logoUrl: logoUrl || DEFAULT_PUBLIC_LOGO });
  const text = [
    `Hola ${name || 'cliente'},`,
    '',
    'Recibimos una solicitud para iniciar sesión en ML Consulting Services.',
    'Abre el siguiente enlace para entrar a tu cuenta:',
    actionUrl,
    '',
    'Si no solicitaste este correo, puedes ignorarlo.'
  ].join('\n');

  if (primary) {
    try {
      await sendWithConfig(primary, { to, subject, text, html });
      return;
    } catch (primaryErr) {
      if (!fallback) throw primaryErr;
      console.warn('SMTP primario falló, usando fallback:', primaryErr.message);
    }
  }

  await sendWithConfig(fallback, { to, subject, text, html });
}

module.exports = {
  buildMagicLinkHtml,
  isSmtpConfigured,
  sendMagicLinkEmail
};
