const express = require('express');
const router = express.Router();
const { getAppointments, createAppointment, updateAppointment, deleteAppointment } = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/',    getAppointments);
router.post('/',   authorize('customer'), createAppointment);
router.patch('/:id', authorize('manager'), updateAppointment);
router.delete('/:id', authorize('customer', 'manager'), deleteAppointment);

module.exports = router;
