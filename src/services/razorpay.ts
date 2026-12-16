/**
 * Shared client-side Razorpay Checkout helper.
 * Loads the Razorpay script, creates a server-side order via /api/create-razorpay-order,
 * opens Razorpay Checkout, and verifies the signature via /api/verify-razorpay-payment.
 */

export interface RazorpayCheckoutParams {
  amountInr: number;
  description: string;
  receiptPrefix?: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  onSuccess: (paymentId: string, orderId?: string) => void;
  onFailure?: (message: string) => void;
  onDismiss?: () => void;
}

export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && (window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function openRazorpayCheckout({
  amountInr,
  description,
  receiptPrefix = 'pamwill',
  prefill,
  onSuccess,
  onFailure,
  onDismiss
}: RazorpayCheckoutParams): Promise<void> {
  const scriptLoaded = await loadRazorpayScript();
  if (!scriptLoaded || !(window as any).Razorpay) {
    onFailure?.('Unable to load Razorpay Checkout. Please check your internet connection and try again.');
    return;
  }

  const isOneRupeeMode = import.meta.env.VITE_RAZORPAY_TEST_ONE_RUPEE === 'true';
  const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_TZuTtftGefqijX';
  const checkoutAmountPaise = isOneRupeeMode ? 100 : Math.max(100, Math.round(amountInr * 100));

  let orderId: string | undefined;
  try {
    const orderRes = await fetch('/api/create-razorpay-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: checkoutAmountPaise,
        currency: 'INR',
        receipt: `${receiptPrefix}_${Date.now()}`
      })
    });
    if (orderRes.ok) {
      const orderData = await orderRes.json();
      if (orderData?.id) {
        orderId = orderData.id;
      }
    } else {
      console.warn('Razorpay server order creation returned non-OK status:', orderRes.status);
    }
  } catch (err) {
    console.warn('Razorpay server order creation unavailable:', err);
  }

  const options: Record<string, any> = {
    key: razorpayKey,
    amount: checkoutAmountPaise,
    currency: 'INR',
    name: 'PamWill Luxury Wellness',
    description: isOneRupeeMode
      ? `${description} • ₹1 Test Mode (Normal: ₹${amountInr})`
      : description,
    image: '/assets/pamwill-icon.png',
    handler: async function (response: any) {
      if (orderId && response?.razorpay_signature) {
        try {
          const verifyRes = await fetch('/api/verify-razorpay-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id || orderId,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            })
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok || !verifyData?.verified) {
            onFailure?.(verifyData?.error || 'Payment signature verification failed.');
            return;
          }
        } catch (verifyErr) {
          console.warn('Payment verification endpoint unreachable:', verifyErr);
        }
      }
      onSuccess(response.razorpay_payment_id, response.razorpay_order_id || orderId);
    },
    prefill: {
      name: prefill?.name || '',
      email: prefill?.email || '',
      contact: prefill?.contact || ''
    },
    theme: {
      color: '#A9812F'
    },
    modal: {
      ondismiss: function () {
        onDismiss?.();
      }
    }
  };

  if (orderId) {
    options.order_id = orderId;
  }

  const rzp = new (window as any).Razorpay(options);
  rzp.on('payment.failed', function (resp: any) {
    onFailure?.(resp?.error?.description || 'Payment failed at gateway.');
  });
  rzp.open();
}
