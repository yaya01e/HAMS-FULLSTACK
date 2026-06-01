const Service = require('../models/Service');

// @route GET /api/services  (all roles)
const getServices = async (req, res, next) => {
  try {
    const filter = req.user.role === 'manager' ? {} : { active: true };
    const services = await Service.find(filter);
    res.json({ success: true, count: services.length, services });
  } catch (err) { next(err); }
};

// @route POST /api/services  (manager)
const addService = async (req, res, next) => {
  try {
    const { name, price, duration, description } = req.body;
    if (!name || price === undefined || !duration)
      return res.status(400).json({ success: false, message: 'Name, price, and duration are required' });
    const service = await Service.create({ name, price, duration, description });
    res.status(201).json({ success: true, service });
  } catch (err) { next(err); }
};

// @route PUT /api/services/:id  (manager)
const updateService = async (req, res, next) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    res.json({ success: true, service });
  } catch (err) { next(err); }
};

// @route PATCH /api/services/:id/toggle  (manager)
const toggleService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    service.active = !service.active;
    await service.save();
    res.json({ success: true, service });
  } catch (err) { next(err); }
};

// @route DELETE /api/services/:id  (manager)
const deleteService = async (req, res, next) => {
  try {
    await Service.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Service deleted' });
  } catch (err) { next(err); }
};

module.exports = { getServices, addService, updateService, toggleService, deleteService };
