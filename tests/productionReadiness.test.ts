import crypto from 'node:crypto';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  INITIAL_THERAPISTS,
  INITIAL_BOOKINGS,
  INITIAL_USER,
  INITIAL_VOUCHERS,
  INITIAL_SAVED_ADDRESSES,
  INITIAL_TRAINING_APPLICATIONS,
  INITIAL_CONNECT_INQUIRIES
} from '../src/data/mockData';
import createOrderHandler from '../api/create-razorpay-order.js';
import verifyPaymentHandler from '../api/verify-razorpay-payment.js';
import adminAuthHandler from '../api/admin-auth.js';

function createMockRes() {
  const res: any = {
    statusCode: 200,
    headers: {} as Record<string, string>,
    body: null as any,
    setHeader(key: string, val: string) {
      this.headers[key] = val;
    },
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: any) {
      this.body = payload;
      return this;
    }
  };
  return res;
}

describe('PamWill Clean Data & Vouchers', () => {
  it('has zero mock therapists, bookings, inquiries, or training applications by default', () => {
    expect(INITIAL_THERAPISTS).toEqual([]);
    expect(INITIAL_BOOKINGS).toEqual([]);
    expect(INITIAL_SAVED_ADDRESSES).toEqual([]);
    expect(INITIAL_TRAINING_APPLICATIONS).toEqual([]);
    expect(INITIAL_CONNECT_INQUIRIES).toEqual([]);
    expect(INITIAL_USER.isAuthenticated).toBe(false);
    expect(INITIAL_USER.id).toBe('guest');
  });

  it('has only active, non-expired default vouchers', () => {
    const today = '2026-12-02';
    expect(INITIAL_VOUCHERS.length).toBeGreaterThan(0);
    for (const v of INITIAL_VOUCHERS) {
      expect(v.isActive).toBe(true);
      expect(v.expiryDate > today).toBe(true);
    }
  });
});

describe('Razorpay Backend API (/api/create-razorpay-order & /api/verify-razorpay-payment)', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.RAZORPAY_KEY_ID = 'rzp_test_mockkey';
    process.env.RAZORPAY_KEY_SECRET = 'mock_secret_12345';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it('rejects non-POST requests on create-razorpay-order', async () => {
    const res = createMockRes();
    await createOrderHandler({ method: 'GET' }, res);
    expect(res.statusCode).toBe(405);
  });

  it('rejects amounts below 100 paise', async () => {
    const res = createMockRes();
    await createOrderHandler({ method: 'POST', body: { amount: 50 } }, res);
    expect(res.statusCode).toBe(400);
  });

  it('creates a Razorpay order when credentials and amount are valid', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          id: 'order_test_123',
          amount: 169900,
          currency: 'INR',
          receipt: 'pamwill_123',
          status: 'created'
        })
      })
    );

    const res = createMockRes();
    await createOrderHandler(
      { method: 'POST', body: { amount: 169900, currency: 'INR', receipt: 'pamwill_123' } },
      res
    );

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe('order_test_123');
    expect(res.body.amount).toBe(169900);
  });

  it('verifies a valid Razorpay HMAC-SHA256 signature and rejects invalid ones', async () => {
    const orderId = 'order_abc';
    const paymentId = 'pay_xyz';
    const validSig = crypto
      .createHmac('sha256', 'mock_secret_12345')
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const okRes = createMockRes();
    await verifyPaymentHandler(
      {
        method: 'POST',
        body: {
          razorpay_order_id: orderId,
          razorpay_payment_id: paymentId,
          razorpay_signature: validSig
        }
      },
      okRes
    );
    expect(okRes.statusCode).toBe(200);
    expect(okRes.body.verified).toBe(true);

    const badRes = createMockRes();
    await verifyPaymentHandler(
      {
        method: 'POST',
        body: {
          razorpay_order_id: orderId,
          razorpay_payment_id: paymentId,
          razorpay_signature: '0'.repeat(validSig.length)
        }
      },
      badRes
    );
    expect(badRes.statusCode).toBe(400);
    expect(badRes.body.verified).toBe(false);
  });
});

describe('Admin Auth API (/api/admin-auth)', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('returns 503 when ADMIN_PASSCODE is not configured', async () => {
    delete process.env.ADMIN_PASSCODE;
    const res = createMockRes();
    await adminAuthHandler({ method: 'POST', body: { passcode: 'anything' } }, res);
    expect(res.statusCode).toBe(503);
    expect(res.body.authenticated).toBe(false);
  });

  it('rejects wrong passcode with 401 and accepts valid passcode with 200', async () => {
    process.env.ADMIN_PASSCODE = 'pamwill-super-secret';

    const failRes = createMockRes();
    await adminAuthHandler({ method: 'POST', body: { passcode: 'wrong' } }, failRes);
    expect(failRes.statusCode).toBe(401);
    expect(failRes.body.authenticated).toBe(false);

    const okRes = createMockRes();
    await adminAuthHandler({ method: 'POST', body: { passcode: 'pamwill-super-secret' } }, okRes);
    expect(okRes.statusCode).toBe(200);
    expect(okRes.body.authenticated).toBe(true);
  });
});
