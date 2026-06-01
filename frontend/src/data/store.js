// ═══════════════════════════════════════
//  HAMS — Central Data Store
// ═══════════════════════════════════════

export const initialData = {
  services: [
    { id:'SVC-01', name:'General Maintenance',   price:800,  duration:'2h',  active:true },
    { id:'SVC-02', name:'Engine Repair',          price:3500, duration:'6h',  active:true },
    { id:'SVC-03', name:'Brake Service',          price:1200, duration:'3h',  active:true },
    { id:'SVC-04', name:'Body Work & Paint',      price:4500, duration:'8h',  active:true },
    { id:'SVC-05', name:'Electrical Systems',     price:1800, duration:'4h',  active:true },
    { id:'SVC-06', name:'AC Service',             price:950,  duration:'2h',  active:true },
    { id:'SVC-07', name:'Transmission Repair',    price:5000, duration:'10h', active:true },
    { id:'SVC-08', name:'Suspension & Steering',  price:2200, duration:'5h',  active:false },
  ],
  mechanics: [
    { id:'MECH-01', name:'Dawit Haile',     idNumber:'ETH-9234', phone:'+251 911 100 001', specialist:'Engine & Powertrain',  avatar:'DH', color:'#0066ff', tasks:2, status:'Busy',      joined:'2021-03' },
    { id:'MECH-02', name:'Yohannes Bekele', idNumber:'ETH-7821', phone:'+251 922 200 002', specialist:'Brakes & Suspension',  avatar:'YB', color:'#00ff88', tasks:1, status:'Available', joined:'2020-08' },
    { id:'MECH-03', name:'Tewodros Mesfin', idNumber:'ETH-6610', phone:'+251 933 300 003', specialist:'Electrical Systems',   avatar:'TM', color:'#a855f7', tasks:1, status:'Busy',      joined:'2022-01' },
    { id:'MECH-04', name:'Samuel Girma',    idNumber:'ETH-5503', phone:'+251 944 400 004', specialist:'Body & Paint',         avatar:'SG', color:'#00e5ff', tasks:0, status:'Available', joined:'2023-05' },
    { id:'MECH-05', name:'Kaleab Desta',    idNumber:'ETH-4492', phone:'+251 955 500 005', specialist:'AC & Climate',         avatar:'KD', color:'#ff6a00', tasks:0, status:'Available', joined:'2023-11' },
  ],
  customers: [
    { id:'CUS-01', name:'Abebe Kebede',   phone:'+251 911 234 567', email:'abebe@example.et',  address:'Bole, Addis Ababa' },
    { id:'CUS-02', name:'Selam Tesfaye',  phone:'+251 922 345 678', email:'selam@example.et',  address:'Kirkos, Addis Ababa' },
    { id:'CUS-03', name:'Mulugeta Girma', phone:'+251 933 456 789', email:'mulug@example.et',  address:'Arada, Addis Ababa' },
    { id:'CUS-04', name:'Tigist Alemu',   phone:'+251 944 567 890', email:'tigist@example.et', address:'Yeka, Addis Ababa' },
    { id:'CUS-05', name:'Biruk Tadesse',  phone:'+251 955 678 901', email:'biruk@example.et',  address:'Lideta, Addis Ababa' },
  ],
  vehicles: [
    { id:'VEH-01', customerId:'CUS-01', make:'Toyota',     model:'Corolla',   year:2018, plate:'ABD-1234', vin:'JTDKN3DU4A0000001', mileage:87420,  color:'Silver' },
    { id:'VEH-02', customerId:'CUS-02', make:'Hyundai',    model:'i10',       year:2020, plate:'AA-34567',  vin:'MALAM51BPAM000002', mileage:42110,  color:'White'  },
    { id:'VEH-03', customerId:'CUS-03', make:'Toyota',     model:'Hilux',     year:2016, plate:'4X4-9988',  vin:'MR0EX32GXG7000003', mileage:162500, color:'Blue'   },
    { id:'VEH-04', customerId:'CUS-04', make:'Nissan',     model:'Patrol',    year:2021, plate:'OR-5555',   vin:'JN8AY2NY3L9000004', mileage:28000,  color:'Black'  },
    { id:'VEH-05', customerId:'CUS-05', make:'Suzuki',     model:'Swift',     year:2019, plate:'KA-0011',   vin:'TSMMYD41S00000005', mileage:55800,  color:'Red'    },
    { id:'VEH-06', customerId:'CUS-01', make:'Land Rover', model:'Discovery', year:2017, plate:'ABD-9876',  vin:'SALRGBB41HA000006', mileage:98000,  color:'Green'  },
  ],
  tasks: [
    {
      id:'TASK-001', vehicleId:'VEH-01', customerId:'CUS-01', serviceId:'SVC-02',
      mechanicId:'MECH-01', assignedBy:'MGR', status:'In Progress',
      stages:['Received','Diagnosis','Repair','Paint','Quality Check','Ready'],
      currentStage:2, priority:'High',
      notes:'Knocking sound from engine at startup. Timing chain inspection required.',
      mechanicNotes:'Timing chain found worn. Replacing tensioner and guides.',
      assignedDate:'2026-05-04', estimatedDone:'2026-05-06',
      materialRequests:[
        { id:'MAT-01', item:'Timing Chain Kit', qty:1, price:2400, status:'Approved', requestedBy:'MECH-01', date:'2026-05-04' }
      ],
      history:[
        { date:'2026-05-04 08:00', action:'Task created and assigned to Dawit Haile', by:'Manager' },
        { date:'2026-05-04 09:30', action:'Vehicle received and initial diagnosis started', by:'Dawit Haile' },
        { date:'2026-05-04 14:00', action:'Timing chain identified as root cause', by:'Dawit Haile' },
        { date:'2026-05-04 14:30', action:'Material request submitted for Timing Chain Kit', by:'Dawit Haile' },
        { date:'2026-05-04 15:00', action:'Material request approved', by:'Manager' },
      ],
      customerNotified:false, finishedByMechanic:false, approvedByManager:false,
    },
    {
      id:'TASK-002', vehicleId:'VEH-03', customerId:'CUS-03', serviceId:'SVC-03',
      mechanicId:'MECH-02', assignedBy:'MGR', status:'Completed',
      stages:['Received','Diagnosis','Repair','Quality Check','Ready'],
      currentStage:4, priority:'Medium',
      notes:'Brake pedal feels soft.',
      mechanicNotes:'Front and rear pads replaced. Rotors resurfaced.',
      assignedDate:'2026-05-03', estimatedDone:'2026-05-03',
      materialRequests:[
        { id:'MAT-02', item:'Brake Pad Set (Front)', qty:1, price:650,  status:'Approved', requestedBy:'MECH-02', date:'2026-05-03' },
        { id:'MAT-03', item:'Brake Pad Set (Rear)',  qty:1, price:580,  status:'Approved', requestedBy:'MECH-02', date:'2026-05-03' },
      ],
      history:[
        { date:'2026-05-03 08:00', action:'Task created', by:'Manager' },
        { date:'2026-05-03 09:00', action:'Diagnosis complete — pads and rotors worn', by:'Yohannes Bekele' },
        { date:'2026-05-03 16:00', action:'Brake service completed successfully', by:'Yohannes Bekele' },
        { date:'2026-05-03 16:30', action:'Task marked complete', by:'Yohannes Bekele' },
      ],
      customerNotified:true, finishedByMechanic:true, approvedByManager:true,
    },
    {
      id:'TASK-003', vehicleId:'VEH-04', customerId:'CUS-04', serviceId:'SVC-04',
      mechanicId:'MECH-01', assignedBy:'MGR', status:'Awaiting Parts',
      stages:['Received','Diagnosis','Repair','Paint','Quality Check','Ready'],
      currentStage:1, priority:'Low',
      notes:'Rear bumper damaged, needs replacement and repaint.',
      mechanicNotes:'Waiting for replacement rear bumper from supplier.',
      assignedDate:'2026-05-05', estimatedDone:'2026-05-08',
      materialRequests:[
        { id:'MAT-04', item:'Rear Bumper Assembly', qty:1, price:3200, status:'Pending', requestedBy:'MECH-01', date:'2026-05-05' },
        { id:'MAT-05', item:'Primer & Paint Set',   qty:2, price:800,  status:'Pending', requestedBy:'MECH-01', date:'2026-05-05' },
      ],
      history:[
        { date:'2026-05-05 10:00', action:'Task created and assigned', by:'Manager' },
        { date:'2026-05-05 11:00', action:'Vehicle received', by:'Dawit Haile' },
        { date:'2026-05-05 12:00', action:'Material requests submitted', by:'Dawit Haile' },
      ],
      customerNotified:false, finishedByMechanic:false, approvedByManager:false,
    },
    {
      id:'TASK-004', vehicleId:'VEH-02', customerId:'CUS-02', serviceId:'SVC-05',
      mechanicId:'MECH-03', assignedBy:'MGR', status:'Testing',
      stages:['Received','Diagnosis','Repair','Testing','Ready'],
      currentStage:3, priority:'Medium',
      notes:'Car battery drains overnight.',
      mechanicNotes:'Replaced alternator. Running charging system load test.',
      assignedDate:'2026-04-30', estimatedDone:'2026-05-01',
      materialRequests:[
        { id:'MAT-06', item:'Alternator 90A', qty:1, price:4500, status:'Approved', requestedBy:'MECH-03', date:'2026-04-30' },
      ],
      history:[
        { date:'2026-04-30 08:00', action:'Task created', by:'Manager' },
        { date:'2026-04-30 10:00', action:'Alternator confirmed faulty', by:'Tewodros Mesfin' },
        { date:'2026-04-30 15:00', action:'New alternator installed', by:'Tewodros Mesfin' },
        { date:'2026-05-01 09:00', action:'Load testing in progress', by:'Tewodros Mesfin' },
      ],
      customerNotified:false, finishedByMechanic:false, approvedByManager:false,
    },
  ],
  appointments: [
    { id:'APT-001', customerId:'CUS-01', vehicleId:'VEH-01', serviceId:'SVC-02', date:'2026-05-04', time:'09:00', status:'Confirmed', notes:'Engine knocking' },
    { id:'APT-002', customerId:'CUS-02', vehicleId:'VEH-02', serviceId:'SVC-01', date:'2026-05-07', time:'11:00', status:'Pending',   notes:'Routine check' },
    { id:'APT-003', customerId:'CUS-05', vehicleId:'VEH-05', serviceId:'SVC-06', date:'2026-05-09', time:'10:00', status:'Pending',   notes:'AC not cooling' },
  ],
  notifications: [
    { id:'NTF-01', to:'CUS-03', message:'Your Toyota Hilux brake service is complete! Please collect your vehicle.', date:'2026-05-03', read:true },
    { id:'NTF-02', to:'MECH-01', message:'Material request MAT-01 (Timing Chain Kit) has been approved.', date:'2026-05-04', read:false },
    { id:'NTF-03', to:'MGR',    message:'TASK-004 marked complete by Tewodros Mesfin — awaiting your approval.', date:'2026-05-01', read:false },
  ],
  notepad: {
    'MECH-01': 'Check timing belt tension on VEH-01 after chain replacement.\nOrder extra oil filters for next week.',
    'MECH-02': 'Customer mentioned rear suspension noise.',
    'MECH-03': 'Need to calibrate battery tester.',
    'MECH-04': '',
    'MECH-05': '',
  },
};

// ─── helper selectors ───
export const getById = (arr, id) => arr.find(x => x.id === id);
export const tasksByMechanic = (tasks, mId) => tasks.filter(t => t.mechanicId === mId);
export const tasksByCustomer = (tasks, cId) => tasks.filter(t => t.customerId === cId);
export const vehiclesByCustomer = (vehicles, cId) => vehicles.filter(v => v.customerId === cId);

export const STATUS_CHIP = {
  'In Progress':    'chip-active',
  'Pending':        'chip-pending',
  'Completed':      'chip-done',
  'Awaiting Parts': 'chip-parts',
  'Testing':        'chip-test',
  'Confirmed':      'chip-active',
  'Cancelled':      'chip-cancel',
};
export const PRIO_CHIP = { High:'chip-high', Medium:'chip-medium', Low:'chip-low' };

export const TASK_STAGES_DEFAULT = ['Received','Diagnosis','Repair','Quality Check','Ready'];
