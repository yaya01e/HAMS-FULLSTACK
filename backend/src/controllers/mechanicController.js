const User = require('../models/User');
const Mechanic = require('../models/Mechanic');

const MECH_COLORS = ['#0066ff','#00ff88','#a855f7','#00e5ff','#ff6a00','#ffc947','#ff2d55'];

const generatePassword = (len = 8) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let pw = '';
  for (let i = 0; i < len; i += 1) {
    pw += chars[Math.floor(Math.random() * chars.length)];
  }
  return pw;
};

// @route GET /api/mechanics  (manager)
const getAllMechanics = async (req, res, next) => {
  try {
    const mechanics = await Mechanic.find({ isActive: true }).populate('userId', 'name email phone');
    res.json({ success: true, count: mechanics.length, mechanics });
  } catch (err) { next(err); }
};

// @route POST /api/mechanics  (manager)
const addMechanic = async (req, res, next) => {
  try {
    const { name, email, password, phone, idNumber, specialist } = req.body;
    if (!name || !email || !phone || !idNumber || !specialist)
      return res.status(400).json({ success: false, message: 'All fields are required' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success: false, message: 'Email already registered' });

    const generatedPassword = password || generatePassword(10);
    const count = await Mechanic.countDocuments();
    const color = MECH_COLORS[count % MECH_COLORS.length];
    const avatar = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    const user = await User.create({ name, email, password: generatedPassword, role: 'mechanic', phone });
    const mechanic = await Mechanic.create({
      userId: user._id, idNumber, specialist, phone,
      avatar, color, joined: new Date().toISOString().slice(0, 7),
    });

    res.status(201).json({
      success: true,
      mechanic: { ...mechanic.toObject(), user: user.toJSON() },
      credentials: { email: user.email, password: generatedPassword },
    });
  } catch (err) { next(err); }
};

// @route DELETE /api/mechanics/:id  (manager)
const removeMechanic = async (req, res, next) => {
  try {
    const mechanic = await Mechanic.findById(req.params.id);
    if (!mechanic) return res.status(404).json({ success: false, message: 'Mechanic not found' });
    if (mechanic.taskCount > 0)
      return res.status(400).json({ success: false, message: 'Cannot remove mechanic with active tasks' });

    mechanic.isActive = false;
    await mechanic.save();
    await User.findByIdAndUpdate(mechanic.userId, { isActive: false });
    res.json({ success: true, message: 'Mechanic removed successfully' });
  } catch (err) { next(err); }
};

// @route GET /api/mechanics/:id  (manager)
const getMechanic = async (req, res, next) => {
  try {
    const mechanic = await Mechanic.findById(req.params.id).populate('userId', 'name email phone');
    if (!mechanic) return res.status(404).json({ success: false, message: 'Mechanic not found' });
    res.json({ success: true, mechanic });
  } catch (err) { next(err); }
};

// @route PUT /api/mechanics/:id  (manager)
const updateMechanic = async (req, res, next) => {
  try {
    const mechanic = await Mechanic.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!mechanic) return res.status(404).json({ success: false, message: 'Mechanic not found' });
    res.json({ success: true, mechanic });
  } catch (err) { next(err); }
};

module.exports = { getAllMechanics, addMechanic, removeMechanic, getMechanic, updateMechanic };
