const tls = require('tls');

let nodemailer = null;
try {
  nodemailer = require('nodemailer');
} catch (_) {
  nodemailer = null;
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
  const safeLogo = logoUrl ? escapeHtml(logoUrl) : '';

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
          <!-- Barra superior de marca -->
          <tr>
            <td style="height:6px;background:linear-gradient(90deg,#6A2035 0%,#C8A76B 100%);background-color:#6A2035;font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- Encabezado con logo y nombre de la empresa -->
          <tr>
            <td align="center" style="padding:32px 32px 20px;border-bottom:1px solid #F2ECE4;">
              ${safeLogo ? `<img src="${safeLogo}" alt="ML Consulting Services" width="68" height="68" style="display:block;width:68px;height:68px;object-fit:contain;margin:0 auto 12px;border-radius:12px;">` : ''}
              <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:700;color:#3F1220;letter-spacing:0.3px;">
                ML Consulting <span style="color:#A8813C;font-style:italic;font-weight:600;">Services</span>
              </h1>
              <p style="margin:6px 0 0;font-size:12px;text-transform:uppercase;letter-spacing:1.4px;color:#8A7E78;font-weight:600;">
                Acceso a tu cuenta
              </p>
            </td>
          </tr>

          <!-- Cuerpo del mensaje -->
          <tr>
            <td style="padding:32px 32px 28px;">
              <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#343434;">
                Hola <strong>${safeName}</strong>,
              </p>
              <p style="margin:0 0 24px;font-size:15px;line-height:1.65;color:#57504C;">
                Recibimos una solicitud para iniciar sesión en <strong>ML Consulting Services</strong> sin usar contraseña.
                Haz clic en el siguiente botón para acceder directamente a tu cuenta y tus cursos:
              </p>

              <!-- Botón CTA -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center" style="padding:8px 0 28px;">
                    <a href="${safeUrl}" target="_blank" rel="noopener noreferrer"
                       style="display:inline-block;background-color:#6A2035;color:#FFFFFF;text-decoration:none;font-size:15px;font-weight:700;padding:15px 34px;border-radius:50px;letter-spacing:0.3px;box-shadow:0 6px 18px rgba(106,32,53,0.28);">
                      Iniciar sesión ahora &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Enlace de respaldo -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FAF8F5;border:1px solid #EFE8DF;border-radius:10px;">
                <tr>
                  <td style="padding:14px 16px;">
                    <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6B6460;">
                      ¿El botón no funciona? Copia y pega este enlace en tu navegador:
                    </p>
                    <p style="margin:0;font-size:12px;line-height:1.5;word-break:break-all;">
                      <a href="${safeUrl}" style="color:#6A2035;text-decoration:underline;">${safeUrl}</a>
                    </p>
                  </td>
                </tr>
              </table>

              <p style="margin:22px 0 0;font-size:13px;line-height:1.5;color:#8A7E78;">
                Este enlace es personal y expira automáticamente por tu seguridad. Si no solicitaste este correo, puedes ignorarlo.
              </p>
            </td>
          </tr>

          <!-- Pie de página -->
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

function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_USER &&
    process.env.SMTP_PASS
  );
}

function createTransporter() {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE === 'true'
    : port === 465;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user: String(process.env.SMTP_USER || '').trim(),
      pass: String(process.env.SMTP_PASS || '').replace(/\s+/g, '')
    }
  });
}

function sendViaNativeTlsSmtp({ host, port, user, pass, from, to, subject, text, html }) {
  return new Promise((resolve, reject) => {
    const boundary = 'ml_boundary_' + Date.now().toString(36);
    const socket = tls.connect({ host, port, servername: host }, () => {});
    socket.setEncoding('utf8');

    let buffer = '';
    let step = 0;

    const sendLine = line => socket.write(line + '\r\n');

    const rawMessage = [
      `From: ${from}`,
      `To: ${to}`,
      `Subject: =?UTF-8?B?${Buffer.from(subject, 'utf8').toString('base64')}?=`,
      'MIME-Version: 1.0',
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      '',
      `--${boundary}`,
      'Content-Type: text/plain; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      Buffer.from(text, 'utf8').toString('base64'),
      '',
      `--${boundary}`,
      'Content-Type: text/html; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      Buffer.from(html, 'utf8').toString('base64'),
      '',
      `--${boundary}--`,
      '.'
    ].join('\r\n');

    socket.on('data', chunk => {
      buffer += chunk;
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line || /^\d{3}-/.test(line)) continue;
        const code = parseInt(line.slice(0, 3), 10);
        if (code >= 400) {
          socket.destroy();
          return reject(new Error(`SMTP error ${code}: ${line}`));
        }
        if (step === 0 && code === 220) {
          step = 1;
          sendLine(`EHLO ${host}`);
        } else if (step === 1 && code === 250) {
          step = 2;
          sendLine('AUTH LOGIN');
        } else if (step === 2 && code === 334) {
          step = 3;
          sendLine(Buffer.from(user, 'utf8').toString('base64'));
        } else if (step === 3 && code === 334) {
          step = 4;
          sendLine(Buffer.from(pass, 'utf8').toString('base64'));
        } else if (step === 4 && code === 235) {
          step = 5;
          sendLine(`MAIL FROM:<${user}>`);
        } else if (step === 5 && code === 250) {
          step = 6;
          sendLine(`RCPT TO:<${to}>`);
        } else if (step === 6 && (code === 250 || code === 251)) {
          step = 7;
          sendLine('DATA');
        } else if (step === 7 && code === 354) {
          step = 8;
          sendLine(rawMessage);
        } else if (step === 8 && code === 250) {
          step = 9;
          sendLine('QUIT');
          socket.end();
          return resolve();
        }
      }
    });

    socket.on('error', reject);
  });
}

async function sendMagicLinkEmail({ to, name, actionUrl, logoUrl }) {
  if (!isSmtpConfigured()) {
    throw new Error('SMTP_NOT_CONFIGURED');
  }

  const fromEmail = process.env.SMTP_FROM || process.env.SMTP_USER;
  const fromName = process.env.SMTP_FROM_NAME || 'ML Consulting Services';
  const from = `"${fromName}" <${fromEmail}>`;
  const subject = 'Tu enlace de acceso — ML Consulting Services';

  const html = buildMagicLinkHtml({ name, actionUrl, logoUrl });
  const text = [
    `Hola ${name || 'cliente'},`,
    '',
    'Recibimos una solicitud para iniciar sesión en ML Consulting Services.',
    'Abre este enlace en tu navegador para entrar directamente:',
    actionUrl,
    '',
    'Si no solicitaste este correo, puedes ignorarlo.'
  ].join('\n');

  if (nodemailer) {
    const transporter = createTransporter();
    await transporter.sendMail({ from, to, subject, text, html });
    return;
  }

  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 465);
  await sendViaNativeTlsSmtp({
    host,
    port,
    user: String(process.env.SMTP_USER || '').trim(),
    pass: String(process.env.SMTP_PASS || '').replace(/\s+/g, ''),
    from,
    to,
    subject,
    text,
    html
  });
}

module.exports = {
  buildMagicLinkHtml,
  isSmtpConfigured,
  sendMagicLinkEmail
};
