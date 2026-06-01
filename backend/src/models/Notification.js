const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  to:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  type:    { type: String, enum: ['info', 'success', 'warning', 'task', 'material', 'approval'], default: 'info' },
  read:    { type: Boolean, default: false },
  link:    { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
