const mongoose = require('mongoose');

const mechanicSchema = new mongoose.Schema({
  userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  idNumber:   { type: String, required: true, unique: true, trim: true },
  specialist: { type: String, required: true },
  phone:      { type: String, required: true },
  avatar:     { type: String },
  color:      { type: String, default: '#0066ff' },
  status:     { type: String, enum: ['Available', 'Busy'], default: 'Available' },
  taskCount:  { type: Number, default: 0 },
  joined:     { type: String },
  isActive:   { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Mechanic', mechanicSchema);
