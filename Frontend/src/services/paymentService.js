// services/paymentService.js
// FIX: All endpoints now match actual backend routes.
//
// Changes:
//   createPaymentIntent: POST /payment/create-intent  → POST /payments/create-order
//   verifyPayment:       POST /payment/verify          → POST /payments/verify (with full payload)
//   directEnroll:        NEW  → POST /payments/enroll  (for free/test courses)
//   getRazorpayKey:      NEW  → GET  /payments/key
//   getPaymentHistory:   Removed (route doesn't exist in backend)
//   getInvoice:          Removed (route doesn't exist in backend)

import api from './api';

const paymentService = {
  // Get Razorpay public key from backend
  getRazorpayKey: async () => {
    try {
      const response = await api.get('/payments/key');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Create a Razorpay order
  // FIX: was /payment/create-intent → /payments/create-order
  createOrder: async (courseId) => {
    try {
      const response = await api.post('/payments/create-order', { courseId });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Verify Razorpay payment signature and enroll student
  // FIX: was POST /payment/verify with just paymentId
  //      Now sends full Razorpay callback payload + courseId
  verifyPayment: async ({ razorpay_order_id, razorpay_payment_id, razorpay_signature, courseId }) => {
    try {
      const response = await api.post('/payments/verify', {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        courseId,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Direct enrollment — for free courses or testing (bypasses payment)
  // FIX: new function using /payments/enroll
  directEnroll: async (courseId) => {
    try {
      const response = await api.post('/payments/enroll', { courseId });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};

export default paymentService;
