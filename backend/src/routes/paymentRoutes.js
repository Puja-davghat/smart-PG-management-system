const express = require('express');
const router = express.Router();
const {
  getPayments,
  createPaymentInvoice,
  createRazorpayOrder,
  verifyRazorpayPayment,
  handleRazorpayWebhook,
  refundPayment,
  getTenantDuesAndActivity,
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

router.post('/webhook', express.json(), handleRazorpayWebhook);

router.use(protect);

router.get('/', getPayments);
router.get('/tenant-activity', authorize('admin', 'pgOwner', 'superAdmin'), getTenantDuesAndActivity);
router.post('/invoice', authorize('admin', 'pgOwner', 'superAdmin'), createPaymentInvoice);
router.post('/create-order', createRazorpayOrder);
router.post('/verify', verifyRazorpayPayment);
router.post('/refund', authorize('admin', 'pgOwner', 'superAdmin'), refundPayment);

module.exports = router;
