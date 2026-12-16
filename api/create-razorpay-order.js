/**
 * Vercel Serverless Function: POST /api/create-razorpay-order
 * Creates a Razorpay Order using server-side credentials.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const keyId = process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return res.status(500).json({
      error: 'Razorpay server credentials are not configured.'
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const amount = Number(body.amount);
    const currency = typeof body.currency === 'string' && body.currency.trim() ? body.currency.trim() : 'INR';
    const receipt = typeof body.receipt === 'string' && body.receipt.trim()
      ? body.receipt.trim().slice(0, 40)
      : `pamwill_${Date.now()}`;

    if (!Number.isFinite(amount) || amount < 100) {
      return res.status(400).json({
        error: 'Invalid amount: must be at least 100 paise (₹1).'
      });
    }

    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const razorpayRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${authHeader}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: Math.round(amount),
        currency,
        receipt,
        notes: body.notes && typeof body.notes === 'object' ? body.notes : undefined
      })
    });

    const data = await razorpayRes.json();
    if (!razorpayRes.ok) {
      return res.status(razorpayRes.status).json({
        error: data?.error?.description || 'Failed to create Razorpay order.',
        details: data?.error || null
      });
    }

    return res.status(200).json({
      id: data.id,
      amount: data.amount,
      currency: data.currency,
      receipt: data.receipt,
      status: data.status
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Unexpected error creating Razorpay order.'
    });
  }
}
