import crypto from 'node:crypto';

/**
 * Vercel Serverless Function: POST /api/admin-auth
 * Verifies the Admin Console passcode against process.env.ADMIN_PASSCODE.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ authenticated: false, error: 'Method not allowed' });
  }

  const configuredPasscode = process.env.ADMIN_PASSCODE;
  if (!configuredPasscode) {
    return res.status(503).json({
      authenticated: false,
      error: 'Admin passcode is not configured on the server (set ADMIN_PASSCODE).'
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const submitted = typeof body.passcode === 'string' ? body.passcode : '';

    const expectedBuf = Buffer.from(configuredPasscode, 'utf8');
    const actualBuf = Buffer.from(submitted, 'utf8');

    const isMatch =
      expectedBuf.length === actualBuf.length &&
      crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!isMatch) {
      return res.status(401).json({
        authenticated: false,
        error: 'Invalid admin passcode.'
      });
    }

    return res.status(200).json({ authenticated: true });
  } catch {
    return res.status(500).json({
      authenticated: false,
      error: 'Unexpected error verifying admin credentials.'
    });
  }
}
