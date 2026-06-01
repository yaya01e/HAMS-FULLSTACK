const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  make:       { type: String, required: true, trim: true },
  model:      { type: String, required: true, trim: true },
  year:       { type: Number, required: true },
  plate:      { type: String, required: true, unique: true, uppercase: true, trim: true },
  vin:        { type: String, trim: true },
  color:      { type: String },
  mileage:    { type: Number, default: 0 },
  isActive:   { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Vehicle', vehicleSchema);
