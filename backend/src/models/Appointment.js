const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vehicleId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  serviceId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  date:       { type: String, required: true },
  time:       { type: String, required: true },
  status:     { type: String, enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'], default: 'Pending' },
  notes:      { type: String },
  convertedToTask: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
