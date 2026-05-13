// Frontend/src/components/payment/RazorpayCheckout.jsx
// Complete, working Razorpay payment flow component.
// Usage:
//   <RazorpayCheckout
//     course={course}            // { _id, courseName, price, thumbnail }
//     onSuccess={() => navigate('/dashboard')}
//     onError={(msg) => toast.error(msg)}
//   />

import React, { useState } from 'react';
import paymentService from '../../services/paymentService';
import { useToast } from '../common/Toast';

const RazorpayCheckout = ({ course, onSuccess, onError }) => {
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (window.Razorpay) { resolve(true); return; }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload  = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePayment = async () => {
    if (!course?._id) return;

    setLoading(true);
    try {
      // Step 1 — Load Razorpay SDK
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        throw new Error('Razorpay SDK failed to load. Check your internet connection.');
      }

      // Step 2 — Create order on backend (returns order_id, amount, currency)
      const orderData = await paymentService.createOrder(course._id);
      if (!orderData.success) throw new Error(orderData.message);

      // Step 3 — Get Razorpay key from backend
      const keyData = await paymentService.getRazorpayKey();

      // Step 4 — Open Razorpay checkout
      const options = {
        key:          keyData.key,                     // rzp_test_...
        amount:       orderData.order.amount,          // in paise
        currency:     orderData.order.currency || 'INR',
        name:         'ZYNOVA',
        description:  orderData.courseName || course.courseName,
        image:        orderData.thumbnail || course.thumbnail,
        order_id:     orderData.order.id,

        handler: async (response) => {
          // Step 5 — Verify payment on backend
          try {
            const verifyData = await paymentService.verifyPayment({
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
              courseId:            course._id,
            });

            if (verifyData.success) {
              toast.success('🎉 Payment successful! You are enrolled.');
              onSuccess?.();
            } else {
              throw new Error('Payment verification failed on server');
            }
          } catch (err) {
            toast.error('Payment verification failed. Contact support.');
            onError?.(err.message);
          }
        },

        prefill: {
          // These can be filled from the logged-in user if available
          name:  '',
          email: '',
        },

        theme: { color: '#06b6d4' },  // Zynova accent color

        modal: {
          ondismiss: () => {
            setLoading(false);
            toast.info('Payment cancelled.');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => {
        setLoading(false);
        toast.error(`Payment failed: ${response.error.description}`);
        onError?.(response.error.description);
      });
      rzp.open();

    } catch (err) {
      toast.error(err.message || 'Could not initiate payment');
      onError?.(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Free course — use direct enroll
  const handleFreeEnroll = async () => {
    setLoading(true);
    try {
      const data = await paymentService.directEnroll(course._id);
      if (data.success) {
        toast.success('Enrolled successfully!');
        onSuccess?.();
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      toast.error(err.message || 'Enrollment failed');
      onError?.(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isFree = !course?.price || course.price === 0;

  return (
    <button
      onClick={isFree ? handleFreeEnroll : handlePayment}
      disabled={loading}
      className="btn-accent"
      style={{
        width: '100%', padding: '14px', fontSize: '1rem',
        cursor: loading ? 'not-allowed' : 'pointer',
        opacity: loading ? 0.7 : 1,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
        border: 'none',
      }}
    >
      {loading ? (
        <>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            style={{ animation: 'spin 0.9s linear infinite' }}>
            <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
          </svg>
          Processing…
        </>
      ) : isFree ? (
        'Enroll for Free →'
      ) : (
        <>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
            <line x1="1" y1="10" x2="23" y2="10"/>
          </svg>
          Pay ₹{course?.price} & Enroll
        </>
      )}
    </button>
  );
};

export default RazorpayCheckout;
