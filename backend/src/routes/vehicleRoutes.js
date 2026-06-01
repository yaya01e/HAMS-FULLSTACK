const express = require('express');
const router = express.Router();
const { getVehicles, getVehicle, addVehicle, updateVehicle, deleteVehicle } = require('../controllers/vehicleController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/',    getVehicles);
router.post('/',   authorize('customer', 'manager'), addVehicle);
router.get('/:id', getVehicle);
router.put('/:id', authorize('customer', 'manager'), updateVehicle);
router.delete('/:id', authorize('customer', 'manager'), deleteVehicle);

module.exports = router;
