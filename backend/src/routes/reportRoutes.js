const express = require('express');
const router = express.Router();
const { getOverview, getCustomerReport } = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/overview',  authorize('manager'), getOverview);
router.get('/customer',  authorize('customer'), getCustomerReport);

module.exports = router;
