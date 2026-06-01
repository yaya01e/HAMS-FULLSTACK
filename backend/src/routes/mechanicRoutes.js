const express = require('express');
const router = express.Router();
const { getAllMechanics, addMechanic, removeMechanic, getMechanic, updateMechanic } = require('../controllers/mechanicController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/',    authorize('manager'), getAllMechanics);
router.post('/',   authorize('manager'), addMechanic);
router.get('/:id', authorize('manager'), getMechanic);
router.put('/:id', authorize('manager'), updateMechanic);
router.delete('/:id', authorize('manager'), removeMechanic);

module.exports = router;
