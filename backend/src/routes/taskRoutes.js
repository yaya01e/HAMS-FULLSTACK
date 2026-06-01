const express = require('express');
const router = express.Router();
const {
  getTasks, getTask, createTask, updateStatus, confirmStage,
  updateMechanicNotes, addMaterialRequest, reviewMaterialRequest, approveTask,
} = require('../controllers/taskController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/',    getTasks);
router.post('/',   authorize('manager'), createTask);
router.get('/:id', getTask);
router.patch('/:id/status',                           authorize('mechanic', 'manager'), updateStatus);
router.patch('/:id/confirm-stage',                    authorize('mechanic'), confirmStage);
router.patch('/:id/notes',                            authorize('mechanic'), updateMechanicNotes);
router.post('/:id/material-request',                  authorize('mechanic'), addMaterialRequest);
router.patch('/:id/material-request/:reqId',          authorize('manager'), reviewMaterialRequest);
router.patch('/:id/approve',                          authorize('manager'), approveTask);

module.exports = router;
