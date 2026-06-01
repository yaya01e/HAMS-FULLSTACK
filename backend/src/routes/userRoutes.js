const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// @route GET /api/users/customers  (manager)
router.get('/customers', protect, authorize('manager'), async (req, res, next) => {
  try {
    const customers = await User.find({ role: 'customer', isActive: true }).select('-password');
    res.json({ success: true, count: customers.length, customers });
  } catch (err) { next(err); }
});

// @route GET /api/users/:id  (manager)
router.get('/:id', protect, authorize('manager'), async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, user });
  } catch (err) { next(err); }
});

module.exports = router;
