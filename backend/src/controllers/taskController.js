const Task = require('../models/Task');
const Mechanic = require('../models/Mechanic');
const Notification = require('../models/Notification');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Service = require('../models/Service');

const addHistory = (task, action, by, byId) => {
  task.history.push({ action, by, byId });
};

const notify = async (toId, message, type = 'info') => {
  await Notification.create({ to: toId, message, type });
};

// @route GET /api/tasks
const getTasks = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'mechanic') filter.mechanicId = req.user._id;
    if (req.user.role === 'customer') filter.customerId = req.user._id;
    if (req.query.status) filter.status = req.query.status;

    const tasks = await Task.find(filter)
      .populate('vehicleId', 'make model year plate color')
      .populate('customerId', 'name email phone')
      .populate('serviceId', 'name price duration')
      .populate('mechanicId', 'name email')
      .populate('assignedBy', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: tasks.length, tasks });
  } catch (err) { next(err); }
};

// @route GET /api/tasks/:id
const getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('vehicleId', 'make model year plate color mileage vin')
      .populate('customerId', 'name email phone address')
      .populate('serviceId', 'name price duration')
      .populate('mechanicId', 'name email phone')
      .populate('assignedBy', 'name')
      .populate('materialRequests.requestedBy', 'name')
      .populate('history.byId', 'name');

    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    // Access control
    if (req.user.role === 'mechanic' && task.mechanicId._id.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });
    if (req.user.role === 'customer' && task.customerId._id.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });

    res.json({ success: true, task });
  } catch (err) { next(err); }
};

// @route POST /api/tasks  (manager)
const createTask = async (req, res, next) => {
  try {
    const { vehicleId, customerId, serviceId, mechanicId, priority, notes, estimatedDone, stages } = req.body;
    if (!vehicleId || !customerId || !serviceId || !mechanicId)
      return res.status(400).json({ success: false, message: 'vehicleId, customerId, serviceId, mechanicId required' });

    const mechUser = await User.findById(mechanicId);
    if (!mechUser) return res.status(404).json({ success: false, message: 'Mechanic not found' });

    const task = await Task.create({
      vehicleId, customerId, serviceId, mechanicId,
      assignedBy: req.user._id,
      priority: priority || 'Medium',
      notes,
      assignedDate: new Date().toISOString().slice(0, 10),
      estimatedDone: estimatedDone || new Date().toISOString().slice(0, 10),
      stages: stages || ['Received', 'Diagnosis', 'Repair', 'Quality Check', 'Ready'],
    });

    addHistory(task, `Task created and assigned to ${mechUser.name}`, req.user.name || 'Manager', req.user._id);
    await task.save();

    // Update mechanic task count
    await Mechanic.findOneAndUpdate({ userId: mechanicId }, { $inc: { taskCount: 1 }, status: 'Busy' });

    // Notify mechanic
    await notify(mechanicId, `New task ${task._id} assigned to you.`, 'task');

    const populated = await Task.findById(task._id)
      .populate('vehicleId', 'make model year plate')
      .populate('customerId', 'name phone')
      .populate('serviceId', 'name price')
      .populate('mechanicId', 'name');

    res.status(201).json({ success: true, task: populated });
  } catch (err) { next(err); }
};

// @route PATCH /api/tasks/:id/status  (mechanic + manager)
const updateStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const validStatuses = ['Pending', 'In Progress', 'Awaiting Parts', 'Testing', 'Completed'];
    if (!validStatuses.includes(status))
      return res.status(400).json({ success: false, message: 'Invalid status' });

    const task = await Task.findById(req.params.id).populate('mechanicId', 'name').populate('customerId', 'name');
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    if (req.user.role === 'mechanic' && task.mechanicId._id.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });

    const stageMap = { 'Pending': 0, 'In Progress': 1, 'Awaiting Parts': 1, 'Testing': 3 };
    if (stageMap[status] !== undefined) {
      task.currentStage = Math.min(stageMap[status], task.stages.length - 1);
    }

    task.status = status;
    addHistory(task, `Status updated to "${status}"${note ? ' — ' + note : ''}`, req.user.name || 'Mechanic', req.user._id);
    await task.save();

    res.json({ success: true, task });
  } catch (err) { next(err); }
};

// @route PATCH /api/tasks/:id/confirm-stage  (mechanic)
const confirmStage = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate('mechanicId', 'name _id').populate('customerId', 'name _id');
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    if (task.mechanicId._id.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });

    const curStage = task.stages[task.currentStage];
    if (task.currentStage < task.stages.length - 1) {
      task.currentStage += 1;
      task.status = 'In Progress';
      addHistory(task, `"${curStage}" confirmed. Moved to "${task.stages[task.currentStage]}"`, req.user.name, req.user._id);
    } else {
      task.status = 'Completed';
      task.finishedByMechanic = true;
      addHistory(task, 'All stages complete. Marked finished — awaiting manager approval.', req.user.name, req.user._id);
      // Notify manager
      const managers = await User.find({ role: 'manager' });
      for (const mgr of managers) {
        await notify(mgr._id, `Task ${task._id} marked complete by ${req.user.name} — awaiting approval.`, 'approval');
      }
    }
    await task.save();
    res.json({ success: true, task });
  } catch (err) { next(err); }
};

// @route PATCH /api/tasks/:id/notes  (mechanic)
const updateMechanicNotes = async (req, res, next) => {
  try {
    const { mechanicNotes } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    if (task.mechanicId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });
    task.mechanicNotes = mechanicNotes;
    await task.save();
    res.json({ success: true, task });
  } catch (err) { next(err); }
};

// @route POST /api/tasks/:id/material-request  (mechanic)
const addMaterialRequest = async (req, res, next) => {
  try {
    const { item, qty, price, reason } = req.body;
    if (!item || !qty || price === undefined)
      return res.status(400).json({ success: false, message: 'Item, qty, and price are required' });

    const task = await Task.findById(req.params.id).populate('mechanicId', 'name _id');
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    if (task.mechanicId._id.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });

    task.materialRequests.push({ item, qty, price, reason, requestedBy: req.user._id });
    addHistory(task, `Material request submitted: ${item} (qty ${qty})`, req.user.name, req.user._id);
    await task.save();

    // Notify managers
    const managers = await User.find({ role: 'manager' });
    for (const mgr of managers) {
      await notify(mgr._id, `Material request from ${req.user.name}: ${item} (x${qty}) for task ${task._id}`, 'material');
    }

    res.status(201).json({ success: true, task });
  } catch (err) { next(err); }
};

// @route PATCH /api/tasks/:id/material-request/:reqId  (manager)
const reviewMaterialRequest = async (req, res, next) => {
  try {
    const { approved } = req.body;
    const task = await Task.findById(req.params.id).populate('mechanicId', '_id name');
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const request = task.materialRequests.id(req.params.reqId);
    if (!request) return res.status(404).json({ success: false, message: 'Material request not found' });

    request.status = approved ? 'Approved' : 'Rejected';
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();

    addHistory(task, `Material request "${request.item}" ${approved ? 'approved' : 'rejected'} by manager`, req.user.name || 'Manager', req.user._id);
    await task.save();

    // Notify mechanic
    await notify(task.mechanicId._id, `Your material request for "${request.item}" has been ${request.status}.`, approved ? 'success' : 'warning');

    res.json({ success: true, task });
  } catch (err) { next(err); }
};

// @route PATCH /api/tasks/:id/approve  (manager)
const approveTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('customerId', 'name _id')
      .populate('mechanicId', 'name _id')
      .populate('vehicleId', 'make model plate')
      .populate('serviceId', 'name');

    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    if (!task.finishedByMechanic)
      return res.status(400).json({ success: false, message: 'Mechanic has not marked task as finished yet' });

    task.approvedByManager = true;
    task.customerNotified = true;
    task.status = 'Completed';
    task.currentStage = task.stages.length - 1;

    addHistory(task, `Task approved by manager. Customer ${task.customerId.name} notified.`, req.user.name || 'Manager', req.user._id);
    await task.save();

    // Reduce mechanic task count
    await Mechanic.findOneAndUpdate(
      { userId: task.mechanicId._id },
      { $inc: { taskCount: -1 } }
    );
    const mechanic = await Mechanic.findOne({ userId: task.mechanicId._id });
    if (mechanic && mechanic.taskCount <= 0) {
      mechanic.taskCount = 0;
      mechanic.status = 'Available';
      await mechanic.save();
    }

    // Notify customer
    await notify(
      task.customerId._id,
      `Your ${task.vehicleId.make} ${task.vehicleId.model} (${task.vehicleId.plate}) is ready for pickup! ${task.serviceId.name} complete.`,
      'success'
    );

    res.json({ success: true, task });
  } catch (err) { next(err); }
};

module.exports = {
  getTasks, getTask, createTask, updateStatus, confirmStage,
  updateMechanicNotes, addMaterialRequest, reviewMaterialRequest, approveTask,
};
