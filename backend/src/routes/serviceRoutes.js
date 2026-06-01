const express = require('express');
const router = express.Router();
const { getServices, addService, updateService, toggleService, deleteService } = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/',              getServices);
router.post('/',             authorize('manager'), addService);
router.put('/:id',           authorize('manager'), updateService);
router.patch('/:id/toggle',  authorize('manager'), toggleService);
router.delete('/:id',        authorize('manager'), deleteService);

module.exports = router;
