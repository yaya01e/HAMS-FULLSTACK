require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Mechanic = require('../models/Mechanic');
const Vehicle = require('../models/Vehicle');
const Service = require('../models/Service');
const Task = require('../models/Task');
const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');

const connectDB = require('./db');

const MECH_COLORS = ['#0066ff', '#00ff88', '#a855f7', '#00e5ff', '#ff6a00'];

const seedDB = async () => {
  await connectDB();

  console.log('🌱 Clearing existing data...');
  await Promise.all([
    User.deleteMany(), Mechanic.deleteMany(), Vehicle.deleteMany(),
    Service.deleteMany(), Task.deleteMany(), Appointment.deleteMany(), Notification.deleteMany(),
  ]);

  // ─── USERS ───
  console.log('👤 Creating users...');
  const managerUser = await User.create({
    name: 'Haile Atsebeha', email: 'manager@hams.et',
    password: 'pass123', role: 'manager', phone: '+251 911 000 001',
  });

  const customerUsers = await User.insertMany([
    { name: 'Abebe Kebede',   email: 'abebe@hams.et',   password: await bcrypt.hash('pass123', 10), role: 'customer', phone: '+251 911 234 567', address: 'Bole, Addis Ababa' },
    { name: 'Selam Tesfaye',  email: 'selam@hams.et',   password: await bcrypt.hash('pass123', 10), role: 'customer', phone: '+251 922 345 678', address: 'Kirkos, Addis Ababa' },
    { name: 'Mulugeta Girma', email: 'mulug@hams.et',   password: await bcrypt.hash('pass123', 10), role: 'customer', phone: '+251 933 456 789', address: 'Arada, Addis Ababa' },
    { name: 'Tigist Alemu',   email: 'tigist@hams.et',  password: await bcrypt.hash('pass123', 10), role: 'customer', phone: '+251 944 567 890', address: 'Yeka, Addis Ababa' },
    { name: 'Biruk Tadesse',  email: 'biruk@hams.et',   password: await bcrypt.hash('pass123', 10), role: 'customer', phone: '+251 955 678 901', address: 'Lideta, Addis Ababa' },
  ]);

  const mechUsers = await User.insertMany([
    { name: 'Dawit Haile',     email: 'dawit@hams.et',    password: await bcrypt.hash('pass123', 10), role: 'mechanic', phone: '+251 911 100 001' },
    { name: 'Yohannes Bekele', email: 'yohannes@hams.et', password: await bcrypt.hash('pass123', 10), role: 'mechanic', phone: '+251 922 200 002' },
    { name: 'Tewodros Mesfin', email: 'tewodros@hams.et', password: await bcrypt.hash('pass123', 10), role: 'mechanic', phone: '+251 933 300 003' },
    { name: 'Samuel Girma',    email: 'samuel@hams.et',   password: await bcrypt.hash('pass123', 10), role: 'mechanic', phone: '+251 944 400 004' },
    { name: 'Kaleab Desta',    email: 'kaleab@hams.et',   password: await bcrypt.hash('pass123', 10), role: 'mechanic', phone: '+251 955 500 005' },
  ]);

  // ─── MECHANIC PROFILES ───
  console.log('🔧 Creating mechanic profiles...');
  const mechData = [
    { specialist: 'Engine & Powertrain', idNumber: 'ETH-9234', taskCount: 2, status: 'Busy' },
    { specialist: 'Brakes & Suspension', idNumber: 'ETH-7821', taskCount: 1, status: 'Busy' },
    { specialist: 'Electrical Systems',  idNumber: 'ETH-6610', taskCount: 1, status: 'Busy' },
    { specialist: 'Body & Paint',        idNumber: 'ETH-5503', taskCount: 0, status: 'Available' },
    { specialist: 'AC & Climate',        idNumber: 'ETH-4492', taskCount: 0, status: 'Available' },
  ];
  const mechanics = await Mechanic.insertMany(
    mechUsers.map((u, i) => ({
      userId: u._id, idNumber: mechData[i].idNumber, specialist: mechData[i].specialist,
      phone: u.phone, avatar: u.name.split(' ').map(n => n[0]).join('').toUpperCase(),
      color: MECH_COLORS[i], taskCount: mechData[i].taskCount, status: mechData[i].status,
      joined: '2021-0' + (i + 1),
    }))
  );

  // ─── SERVICES ───
  console.log('🛠 Creating services...');
  const services = await Service.insertMany([
    { name: 'General Maintenance',   price: 800,  duration: '2h',  active: true },
    { name: 'Engine Repair',         price: 3500, duration: '6h',  active: true },
    { name: 'Brake Service',         price: 1200, duration: '3h',  active: true },
    { name: 'Body Work & Paint',     price: 4500, duration: '8h',  active: true },
    { name: 'Electrical Systems',    price: 1800, duration: '4h',  active: true },
    { name: 'AC Service',            price: 950,  duration: '2h',  active: true },
    { name: 'Transmission Repair',   price: 5000, duration: '10h', active: true },
    { name: 'Suspension & Steering', price: 2200, duration: '5h',  active: false },
  ]);

  // ─── VEHICLES ───
  console.log('🚗 Creating vehicles...');
  const vehicles = await Vehicle.insertMany([
    { customerId: customerUsers[0]._id, make: 'Toyota',     model: 'Corolla',   year: 2018, plate: 'ABD-1234', vin: 'JTDKN3DU4A0000001', mileage: 87420,  color: 'Silver' },
    { customerId: customerUsers[1]._id, make: 'Hyundai',    model: 'i10',       year: 2020, plate: 'AA-34567',  vin: 'MALAM51BPAM000002', mileage: 42110,  color: 'White'  },
    { customerId: customerUsers[2]._id, make: 'Toyota',     model: 'Hilux',     year: 2016, plate: '4X4-9988',  vin: 'MR0EX32GXG7000003', mileage: 162500, color: 'Blue'   },
    { customerId: customerUsers[3]._id, make: 'Nissan',     model: 'Patrol',    year: 2021, plate: 'OR-5555',   vin: 'JN8AY2NY3L9000004', mileage: 28000,  color: 'Black'  },
    { customerId: customerUsers[4]._id, make: 'Suzuki',     model: 'Swift',     year: 2019, plate: 'KA-0011',   vin: 'TSMMYD41S00000005', mileage: 55800,  color: 'Red'    },
    { customerId: customerUsers[0]._id, make: 'Land Rover', model: 'Discovery', year: 2017, plate: 'ABD-9876',  vin: 'SALRGBB41HA000006', mileage: 98000,  color: 'Green'  },
  ]);

  // ─── TASKS ───
  console.log('📋 Creating tasks...');
  const now = new Date().toISOString().replace('T', ' ').slice(0, 16);
  const tasks = await Task.insertMany([
    {
      vehicleId: vehicles[0]._id, customerId: customerUsers[0]._id,
      serviceId: services[1]._id, mechanicId: mechUsers[0]._id, assignedBy: managerUser._id,
      status: 'In Progress', stages: ['Received','Diagnosis','Repair','Paint','Quality Check','Ready'],
      currentStage: 2, priority: 'High',
      notes: 'Knocking sound from engine at startup. Timing chain inspection required.',
      mechanicNotes: 'Timing chain found worn. Replacing tensioner and guides.',
      assignedDate: '2026-05-04', estimatedDone: '2026-05-06',
      materialRequests: [{ item: 'Timing Chain Kit', qty: 1, price: 2400, status: 'Approved', requestedBy: mechUsers[0]._id }],
      history: [
        { action: 'Task created and assigned to Dawit Haile', by: 'Manager', byId: managerUser._id, createdAt: now },
        { action: 'Vehicle received and initial diagnosis started', by: 'Dawit Haile', byId: mechUsers[0]._id, createdAt: now },
        { action: 'Timing chain identified as root cause', by: 'Dawit Haile', byId: mechUsers[0]._id, createdAt: now },
      ],
      customerNotified: false, finishedByMechanic: false, approvedByManager: false,
    },
    {
      vehicleId: vehicles[2]._id, customerId: customerUsers[2]._id,
      serviceId: services[2]._id, mechanicId: mechUsers[1]._id, assignedBy: managerUser._id,
      status: 'Completed', stages: ['Received','Diagnosis','Repair','Quality Check','Ready'],
      currentStage: 4, priority: 'Medium',
      notes: 'Brake pedal feels soft.',
      mechanicNotes: 'Front and rear pads replaced. Rotors resurfaced.',
      assignedDate: '2026-05-03', estimatedDone: '2026-05-03',
      materialRequests: [
        { item: 'Brake Pad Set (Front)', qty: 1, price: 650, status: 'Approved', requestedBy: mechUsers[1]._id },
        { item: 'Brake Pad Set (Rear)',  qty: 1, price: 580, status: 'Approved', requestedBy: mechUsers[1]._id },
      ],
      history: [
        { action: 'Task created', by: 'Manager', byId: managerUser._id },
        { action: 'Brake service completed successfully', by: 'Yohannes Bekele', byId: mechUsers[1]._id },
      ],
      customerNotified: true, finishedByMechanic: true, approvedByManager: true,
    },
    {
      vehicleId: vehicles[3]._id, customerId: customerUsers[3]._id,
      serviceId: services[3]._id, mechanicId: mechUsers[0]._id, assignedBy: managerUser._id,
      status: 'Awaiting Parts', stages: ['Received','Diagnosis','Repair','Paint','Quality Check','Ready'],
      currentStage: 1, priority: 'Low',
      notes: 'Rear bumper damaged, needs replacement and repaint.',
      mechanicNotes: 'Waiting for replacement rear bumper from supplier.',
      assignedDate: '2026-05-05', estimatedDone: '2026-05-08',
      materialRequests: [
        { item: 'Rear Bumper Assembly', qty: 1, price: 3200, status: 'Pending', requestedBy: mechUsers[0]._id },
        { item: 'Primer & Paint Set',   qty: 2, price: 800,  status: 'Pending', requestedBy: mechUsers[0]._id },
      ],
      history: [{ action: 'Task created and assigned', by: 'Manager', byId: managerUser._id }],
      customerNotified: false, finishedByMechanic: false, approvedByManager: false,
    },
    {
      vehicleId: vehicles[1]._id, customerId: customerUsers[1]._id,
      serviceId: services[4]._id, mechanicId: mechUsers[2]._id, assignedBy: managerUser._id,
      status: 'Testing', stages: ['Received','Diagnosis','Repair','Testing','Ready'],
      currentStage: 3, priority: 'Medium',
      notes: 'Car battery drains overnight.',
      mechanicNotes: 'Replaced alternator. Running charging system load test.',
      assignedDate: '2026-04-30', estimatedDone: '2026-05-01',
      materialRequests: [{ item: 'Alternator 90A', qty: 1, price: 4500, status: 'Approved', requestedBy: mechUsers[2]._id }],
      history: [
        { action: 'Task created', by: 'Manager', byId: managerUser._id },
        { action: 'Alternator confirmed faulty', by: 'Tewodros Mesfin', byId: mechUsers[2]._id },
        { action: 'Load testing in progress', by: 'Tewodros Mesfin', byId: mechUsers[2]._id },
      ],
      customerNotified: false, finishedByMechanic: false, approvedByManager: false,
    },
  ]);

  // ─── APPOINTMENTS ───
  console.log('📅 Creating appointments...');
  await Appointment.insertMany([
    { customerId: customerUsers[0]._id, vehicleId: vehicles[0]._id, serviceId: services[1]._id, date: '2026-05-04', time: '09:00', status: 'Confirmed', notes: 'Engine knocking' },
    { customerId: customerUsers[1]._id, vehicleId: vehicles[1]._id, serviceId: services[0]._id, date: '2026-05-07', time: '11:00', status: 'Pending',   notes: 'Routine check' },
    { customerId: customerUsers[4]._id, vehicleId: vehicles[4]._id, serviceId: services[5]._id, date: '2026-05-09', time: '10:00', status: 'Pending',   notes: 'AC not cooling' },
  ]);

  // ─── NOTIFICATIONS ───
  console.log('🔔 Creating notifications...');
  await Notification.insertMany([
    { to: customerUsers[2]._id, message: 'Your Toyota Hilux brake service is complete! Please collect your vehicle.', type: 'success', read: true },
    { to: mechUsers[0]._id,     message: 'Material request (Timing Chain Kit) has been approved.', type: 'success', read: false },
    { to: managerUser._id,      message: 'TASK-004 marked complete by Tewodros Mesfin — awaiting your approval.', type: 'approval', read: false },
  ]);

  console.log('\n✅ Database seeded successfully!\n');
  console.log('─────────────────────────────────────────');
  console.log('🔑 LOGIN CREDENTIALS');
  console.log('─────────────────────────────────────────');
  console.log('Manager:   manager@hams.et   / pass123');
  console.log('Customer:  abebe@hams.et     / pass123');
  console.log('Mechanic:  dawit@hams.et     / pass123');
  console.log('─────────────────────────────────────────\n');

  process.exit(0);
};

seedDB().catch(err => { console.error('Seed error:', err); process.exit(1); });
