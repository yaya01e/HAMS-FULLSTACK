const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');
const User = require('../models/User');

// @route GET /api/appointments
const getAppointments = async (req, res, next) => {
  try {
    const filter = req.user.role === 'customer' ? { customerId: req.user._id } : {};
    if (req.query.status) filter.status = req.query.status;

    const appointments = await Appointment.find(filter)
      .populate('customerId', 'name email phone')
      .populate('vehicleId', 'make model plate year')
      .populate('serviceId', 'name price duration')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: appointments.length, appointments });
  } catch (err) { next(err); }
};

// @route POST /api/appointments  (customer)
const createAppointment = async (req, res, next) => {
  try {
    const { vehicleId, serviceId, date, time, notes } = req.body;
    if (!vehicleId || !serviceId || !date || !time)
      return res.status(400).json({ success: false, message: 'vehicleId, serviceId, date, time are required' });

    const appt = await Appointment.create({
      customerId: req.user._id, vehicleId, serviceId, date, time, notes,
    });

    // Notify managers
    const managers = await User.find({ role: 'manager' });
    for (const mgr of managers) {
      await Notification.create({
        to: mgr._id,
        message: `New appointment booked by ${req.user.name} for ${date} at ${time}`,
        type: 'info',
      });
    }

    const populated = await Appointment.findById(appt._id)
      .populate('customerId', 'name phone')
      .populate('vehicleId', 'make model plate')
      .populate('serviceId', 'name price');

    res.status(201).json({ success: true, appointment: populated });
  } catch (err) { next(err); }
};

// @route PATCH /api/appointments/:id  (manager)
const updateAppointment = async (req, res, next) => {
  try {
    const appt = await Appointment.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('customerId', 'name phone')
      .populate('vehicleId', 'make model plate')
      .populate('serviceId', 'name price');
    if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });

    // Notify customer if confirmed/cancelled
    if (req.body.status === 'Confirmed' || req.body.status === 'Cancelled') {
      await Notification.create({
        to: appt.customerId._id,
        message: `Your appointment on ${appt.date} has been ${req.body.status.toLowerCase()}.`,
        type: req.body.status === 'Confirmed' ? 'success' : 'warning',
      });
    }

    res.json({ success: true, appointment: appt });
  } catch (err) { next(err); }
};

// @route DELETE /api/appointments/:id  (customer/manager)
const deleteAppointment = async (req, res, next) => {
  try {
    const appt = await Appointment.findById(req.params.id);
    if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (req.user.role === 'customer' && appt.customerId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });
    await appt.deleteOne();
    res.json({ success: true, message: 'Appointment cancelled' });
  } catch (err) { next(err); }
};

module.exports = { getAppointments, createAppointment, updateAppointment, deleteAppointment };
