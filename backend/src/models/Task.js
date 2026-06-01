const mongoose = require('mongoose');

const materialRequestSchema = new mongoose.Schema({
  item:          { type: String, required: true },
  qty:           { type: Number, required: true, min: 1 },
  price:         { type: Number, required: true, min: 0 },
  status:        { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  requestedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedAt:    { type: Date },
  reason:        { type: String },
}, { timestamps: true });

const historySchema = new mongoose.Schema({
  action:  { type: String, required: true },
  by:      { type: String, required: true },
  byId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const taskSchema = new mongoose.Schema({
  vehicleId:          { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
  customerId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  serviceId:          { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  mechanicId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedBy:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Awaiting Parts', 'Testing', 'Completed'],
    default: 'Pending',
  },
  stages:        { type: [String], default: ['Received', 'Diagnosis', 'Repair', 'Quality Check', 'Ready'] },
  currentStage:  { type: Number, default: 0 },
  priority:      { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
  notes:         { type: String },
  mechanicNotes: { type: String },
  assignedDate:  { type: String },
  estimatedDone: { type: String },
  materialRequests:    { type: [materialRequestSchema], default: [] },
  history:             { type: [historySchema], default: [] },
  customerNotified:    { type: Boolean, default: false },
  finishedByMechanic:  { type: Boolean, default: false },
  approvedByManager:   { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);
