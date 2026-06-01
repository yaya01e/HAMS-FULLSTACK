const Task = require('../models/Task');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const Mechanic = require('../models/Mechanic');

// @route GET /api/reports/overview  (manager)
const getOverview = async (req, res, next) => {
  try {
    const [totalTasks, activeTasks, completedTasks, totalCustomers, totalMechanics, totalAppointments] = await Promise.all([
      Task.countDocuments(),
      Task.countDocuments({ status: { $ne: 'Completed' } }),
      Task.countDocuments({ status: 'Completed' }),
      User.countDocuments({ role: 'customer' }),
      Mechanic.countDocuments({ isActive: true }),
      Appointment.countDocuments(),
    ]);

    // Revenue from completed tasks
    const revenueData = await Task.aggregate([
      { $match: { status: 'Completed' } },
      { $lookup: { from: 'services', localField: 'serviceId', foreignField: '_id', as: 'service' } },
      { $unwind: '$service' },
      { $group: { _id: null, total: { $sum: '$service.price' } } },
    ]);
    const totalRevenue = revenueData[0]?.total || 0;

    // Revenue by service type
    const revenueByService = await Task.aggregate([
      { $match: { status: 'Completed' } },
      { $lookup: { from: 'services', localField: 'serviceId', foreignField: '_id', as: 'service' } },
      { $unwind: '$service' },
      { $group: { _id: '$service.name', count: { $sum: 1 }, revenue: { $sum: '$service.price' } } },
      { $sort: { revenue: -1 } },
    ]);

    // Mechanic efficiency
    const mechanicStats = await Task.aggregate([
      { $match: { status: 'Completed' } },
      { $lookup: { from: 'users', localField: 'mechanicId', foreignField: '_id', as: 'mechanic' } },
      { $unwind: '$mechanic' },
      { $group: { _id: '$mechanic.name', completedTasks: { $sum: 1 } } },
      { $sort: { completedTasks: -1 } },
    ]);

    res.json({
      success: true,
      overview: { totalTasks, activeTasks, completedTasks, totalCustomers, totalMechanics, totalAppointments, totalRevenue },
      revenueByService,
      mechanicStats,
    });
  } catch (err) { next(err); }
};

// @route GET /api/reports/customer  (customer)
const getCustomerReport = async (req, res, next) => {
  try {
    const tasks = await Task.find({ customerId: req.user._id })
      .populate('serviceId', 'name price')
      .populate('vehicleId', 'make model plate')
      .populate('mechanicId', 'name')
      .sort({ createdAt: -1 });

    const completedTasks = tasks.filter(t => t.status === 'Completed');
    const totalSpent = completedTasks.reduce((sum, t) => sum + (t.serviceId?.price || 0), 0);
    const appointments = await Appointment.find({ customerId: req.user._id });

    res.json({
      success: true,
      report: {
        totalTasks: tasks.length,
        completedTasks: completedTasks.length,
        activeTasks: tasks.filter(t => t.status !== 'Completed').length,
        totalSpent,
        totalAppointments: appointments.length,
      },
      tasks,
    });
  } catch (err) { next(err); }
};

module.exports = { getOverview, getCustomerReport };
