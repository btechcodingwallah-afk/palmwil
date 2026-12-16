import crypto from 'node:crypto';

/**
 * Vercel Serverless Function: POST /api/verify-razorpay-payment
 * Verifies the HMAC-SHA256 signature returned by Razorpay Checkout.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return res.status(500).json({
      verified: false,
      error: 'Razorpay secret is not configured.'
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        verified: false,
        error: 'Missing razorpay_order_id, razorpay_payment_id, or razorpay_signature.'
      });
    }

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedSignature, 'utf8');
    const actualBuf = Buffer.from(String(razorpay_signature), 'utf8');
    const isValid =
      expectedBuf.length === actualBuf.length &&
      crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!isValid) {
      return res.status(400).json({
        verified: false,
        error: 'Invalid payment signature.'
      });
    }

    return res.status(200).json({
      verified: true,
      razorpay_order_id,
      razorpay_payment_id
    });
  } catch (err) {
    return res.status(500).json({
      verified: false,
      error: 'Unexpected error verifying Razorpay payment.'
    });
  }
}
