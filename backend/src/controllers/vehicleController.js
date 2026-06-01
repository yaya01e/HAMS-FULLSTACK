const Vehicle = require('../models/Vehicle');

// @route GET /api/vehicles  (manager sees all, customer sees own)
const getVehicles = async (req, res, next) => {
  try {
    const filter = req.user.role === 'customer' ? { customerId: req.user._id, isActive: true } : { isActive: true };
    const vehicles = await Vehicle.find(filter).populate('customerId', 'name email phone');
    res.json({ success: true, count: vehicles.length, vehicles });
  } catch (err) { next(err); }
};

// @route GET /api/vehicles/:id
const getVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate('customerId', 'name email phone');
    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    // Customers can only see their own vehicle
    if (req.user.role === 'customer' && vehicle.customerId._id.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });
    res.json({ success: true, vehicle });
  } catch (err) { next(err); }
};

// @route POST /api/vehicles
const addVehicle = async (req, res, next) => {
  try {
    const { make, model, year, plate, vin, color, mileage } = req.body;
    if (!make || !model || !year || !plate)
      return res.status(400).json({ success: false, message: 'Make, model, year and plate are required' });

    const customerId = req.user.role === 'customer' ? req.user._id : req.body.customerId;
    const vehicle = await Vehicle.create({ customerId, make, model, year, plate, vin, color, mileage });
    res.status(201).json({ success: true, vehicle });
  } catch (err) { next(err); }
};

// @route PUT /api/vehicles/:id
const updateVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    if (req.user.role === 'customer' && vehicle.customerId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });

    Object.assign(vehicle, req.body);
    await vehicle.save();
    res.json({ success: true, vehicle });
  } catch (err) { next(err); }
};

// @route DELETE /api/vehicles/:id
const deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });
    vehicle.isActive = false;
    await vehicle.save();
    res.json({ success: true, message: 'Vehicle removed' });
  } catch (err) { next(err); }
};

module.exports = { getVehicles, getVehicle, addVehicle, updateVehicle, deleteVehicle };
