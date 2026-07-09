const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Student = require('../models/Student');
const Request = require('../models/Request');
const GateLog = require('../models/GateLog');
const GuestEntry = require('../models/GuestEntry');
const Bus = require('../models/Bus');
const BusLog = require('../models/BusLog');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected for seeding...');
};

// ─── Seed Data ────────────────────────────────────────────────────────────────

const usersData = [
  // Admin
  { name: 'Admin User',       email: 'admin@campusgate.edu',    password: 'Admin@123',    role: 'admin',    phone: '9000000001' },
  // Staff
  { name: 'Dr. Ramesh Kumar', email: 'staff1@campusgate.edu',   password: 'Staff@123',    role: 'staff',    phone: '9000000002' },
  { name: 'Mrs. Priya Nair',  email: 'staff2@campusgate.edu',   password: 'Staff@123',    role: 'staff',    phone: '9000000003' },
  // Security
  { name: 'Guard Selvam',     email: 'security1@campusgate.edu',password: 'Security@123', role: 'security', phone: '9000000004' },
  { name: 'Guard Balu',       email: 'security2@campusgate.edu',password: 'Security@123', role: 'security', phone: '9000000005' },
  // Parents
  { name: 'Mr. Arun Sharma',  email: 'parent1@campusgate.edu',  password: 'Parent@123',   role: 'parent',   phone: '9000000006' },
  { name: 'Mrs. Latha Raj',   email: 'parent2@campusgate.edu',  password: 'Parent@123',   role: 'parent',   phone: '9000000007' },
  { name: 'Mr. Vijay Menon',  email: 'parent3@campusgate.edu',  password: 'Parent@123',   role: 'parent',   phone: '9000000008' },
  { name: 'Mrs. Geetha Krishnan', email: 'parent4@campusgate.edu', password: 'Parent@123', role: 'parent',  phone: '9000000014' },
  // Students
  { name: 'Karthik Sharma',   email: 'student1@campusgate.edu', password: 'Student@123',  role: 'student',  phone: '9000000009' },
  { name: 'Anitha Raj',       email: 'student2@campusgate.edu', password: 'Student@123',  role: 'student',  phone: '9000000010' },
  { name: 'Suresh Menon',     email: 'student3@campusgate.edu', password: 'Student@123',  role: 'student',  phone: '9000000011' },
  { name: 'Deepa Krishnan',   email: 'student4@campusgate.edu', password: 'Student@123',  role: 'student',  phone: '9000000012' },
  { name: 'Rahul Verma',      email: 'student5@campusgate.edu', password: 'Student@123',  role: 'student',  phone: '9000000013' },
];

const busesData = [
  {
    busNo: 'TN01AB1234',
    driverName: 'Murugan K',
    driverPhone: '9876543210',
    route: 'Route 1 - City Center via Main Road',
    stops: [
      { stopName: 'City Bus Stand', stopOrder: 1 },
      { stopName: 'Market Cross', stopOrder: 2 },
      { stopName: 'Railway Station', stopOrder: 3 },
      { stopName: 'College Gate', stopOrder: 4 },
    ],
    scheduledArrival: '08:00',
    scheduledDeparture: '17:30',
    capacity: 50,
  },
  {
    busNo: 'TN01CD5678',
    driverName: 'Rajan S',
    driverPhone: '9876543211',
    route: 'Route 2 - North Zone',
    stops: [
      { stopName: 'North Bus Stand', stopOrder: 1 },
      { stopName: 'North Market', stopOrder: 2 },
      { stopName: 'College Gate', stopOrder: 3 },
    ],
    scheduledArrival: '08:15',
    scheduledDeparture: '17:45',
    capacity: 45,
  },
  {
    busNo: 'TN01EF9012',
    driverName: 'Suresh P',
    driverPhone: '9876543212',
    route: 'Route 3 - South Zone via Highway',
    stops: [
      { stopName: 'South Terminal', stopOrder: 1 },
      { stopName: 'Highway Junction', stopOrder: 2 },
      { stopName: 'College Gate', stopOrder: 3 },
    ],
    scheduledArrival: '07:45',
    scheduledDeparture: '17:15',
    capacity: 60,
  },
];

// ─── Main Seeder ──────────────────────────────────────────────────────────────

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    console.log('Clearing existing data...');
    await Promise.all([
      User.deleteMany(),
      Student.deleteMany(),
      Request.deleteMany(),
      GateLog.deleteMany(),
      GuestEntry.deleteMany(),
      Bus.deleteMany(),
      BusLog.deleteMany(),
    ]);

    // Create users (password hashing handled by model pre-save hook)
    console.log('Creating users...');
    const createdUsers = await User.create(usersData);

    // Map users by email for easy reference
    const userMap = {};
    createdUsers.forEach((u) => { userMap[u.email] = u; });

    // Create buses
    console.log('Creating buses...');
    const adminUser = userMap['admin@campusgate.edu'];
    const createdBuses = await Bus.create(
      busesData.map((b) => ({ ...b, createdBy: adminUser._id }))
    );

    // Create student profiles
    console.log('Creating student profiles...');
    const studentsData = [
      {
        userId:     userMap['student1@campusgate.edu']._id,
        registerNo: 'REG2021001',
        department: 'Computer Science',
        year: 3, section: 'A',
        type: 'hosteller',
        parentId:   userMap['parent1@campusgate.edu']._id,
        hostelRoom: 'H-204',
        bloodGroup: 'O+',
        address: '12, Gandhi Nagar, Chennai - 600001',
      },
      {
        userId:     userMap['student2@campusgate.edu']._id,
        registerNo: 'REG2021002',
        department: 'Electronics',
        year: 2, section: 'B',
        type: 'hosteller',
        parentId:   userMap['parent2@campusgate.edu']._id,
        hostelRoom: 'H-105',
        bloodGroup: 'B+',
        address: '5, Anna Nagar, Coimbatore - 641001',
      },
      {
        userId:     userMap['student3@campusgate.edu']._id,
        registerNo: 'REG2021003',
        department: 'Mechanical',
        year: 4, section: 'A',
        type: 'dayScholar',
        parentId:   userMap['parent3@campusgate.edu']._id,
        bloodGroup: 'A+',
        address: '7, Lake View Road, Madurai - 625001',
      },
      {
        userId:     userMap['student4@campusgate.edu']._id,
        registerNo: 'REG2022001',
        department: 'Computer Science',
        year: 2, section: 'C',
        type: 'dayScholar',
        parentId:   userMap['parent4@campusgate.edu']._id,  // dedicated parent — not shared
        bloodGroup: 'AB+',
        address: '3, Rose Street, Chennai - 600014',
      },
      {
        userId:     userMap['student5@campusgate.edu']._id,
        registerNo: 'REG2022002',
        department: 'Civil',
        year: 1, section: 'A',
        type: 'hosteller',
        parentId:   userMap['parent2@campusgate.edu']._id,
        hostelRoom: 'H-310',
        bloodGroup: 'O-',
        address: '88, MG Road, Bangalore - 560001',
      },
    ];

    const createdStudents = await Student.create(studentsData);
    const studentMap = {};
    createdStudents.forEach((s) => { studentMap[s.registerNo] = s; });

    // Create sample requests
    console.log('Creating sample requests...');
    const now = new Date();
    const tomorrow = new Date(now); tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(now); dayAfter.setDate(dayAfter.getDate() + 2);
    const yesterday = new Date(now); yesterday.setDate(yesterday.getDate() - 1);
    const lastWeek = new Date(now); lastWeek.setDate(lastWeek.getDate() - 7);

    const requestsData = [
      // Completed leave - Karthik (hosteller)
      {
        studentId: studentMap['REG2021001']._id,
        type: 'leave',
        reason: 'Family function - sister\'s wedding ceremony',
        fromDate: lastWeek,
        toDate: new Date(lastWeek.getTime() + 3 * 86400000),
        parentApproval: {
          status: 'approved',
          approvedBy: userMap['parent1@campusgate.edu']._id,
          approvedAt: new Date(lastWeek.getTime() - 86400000),
          remarks: 'Approved',
        },
        staffApproval: {
          status: 'approved',
          approvedBy: userMap['staff1@campusgate.edu']._id,
          approvedAt: new Date(lastWeek.getTime() - 43200000),
          remarks: 'Approved after verification',
        },
        securityStatus: 'verified_in',
        finalStatus: 'completed',
      },
      // Pending outing - Anitha (hosteller)
      {
        studentId: studentMap['REG2021002']._id,
        type: 'outing',
        reason: 'Medical appointment at City Hospital',
        outingDate: tomorrow,
        expectedReturnTime: new Date(tomorrow.getTime() + 4 * 3600000),
        parentApproval: { status: 'pending' },
        staffApproval: { status: 'not_required' },
        finalStatus: 'pending',
      },
      // Parent-approved outing - Karthik (hosteller)
      {
        studentId: studentMap['REG2021001']._id,
        type: 'outing',
        reason: 'Shopping and personal errands',
        outingDate: tomorrow,
        expectedReturnTime: new Date(tomorrow.getTime() + 6 * 3600000),
        parentApproval: {
          status: 'approved',
          approvedBy: userMap['parent1@campusgate.edu']._id,
          approvedAt: yesterday,
          remarks: 'Please be back on time',
        },
        staffApproval: { status: 'not_required' },
        finalStatus: 'parent_approved',
      },
      // Pending leave - Suresh (day scholar)
      {
        studentId: studentMap['REG2021003']._id,
        type: 'leave',
        reason: 'Medical leave - fever and cold',
        fromDate: tomorrow,
        toDate: dayAfter,
        parentApproval: { status: 'pending' },
        staffApproval: { status: 'pending' },
        finalStatus: 'pending',
      },
      // Staff-approved leave (ready for security) - Rahul (hosteller)
      {
        studentId: studentMap['REG2022002']._id,
        type: 'leave',
        reason: 'National sports competition at Delhi',
        fromDate: dayAfter,
        toDate: new Date(dayAfter.getTime() + 4 * 86400000),
        parentApproval: {
          status: 'approved',
          approvedBy: userMap['parent2@campusgate.edu']._id,
          approvedAt: yesterday,
          remarks: 'Good luck!',
        },
        staffApproval: {
          status: 'approved',
          approvedBy: userMap['staff1@campusgate.edu']._id,
          approvedAt: now,
          remarks: 'Approved - represent our college well',
        },
        securityStatus: 'pending',
        finalStatus: 'staff_approved',
      },
      // Permission - Deepa (day scholar)
      {
        studentId: studentMap['REG2022001']._id,
        type: 'permission',
        reason: 'Bank work - update documents',
        outingDate: now,
        expectedReturnTime: new Date(now.getTime() + 2 * 3600000),
        parentApproval: { status: 'not_required' },
        staffApproval: {
          status: 'approved',
          approvedBy: userMap['staff2@campusgate.edu']._id,
          approvedAt: new Date(now.getTime() - 30 * 60000),
          remarks: 'Approved',
        },
        securityStatus: 'verified_out',
        finalStatus: 'security_verified',
      },
    ];

    const createdRequests = await Request.create(requestsData);

    // Create gate log for the completed leave and active permission
    console.log('Creating gate logs...');
    await GateLog.create([
      {
        studentId: studentMap['REG2021001']._id,
        requestId: createdRequests[0]._id,
        verifiedBy: userMap['security1@campusgate.edu']._id,
        outTime: lastWeek,
        inTime: new Date(lastWeek.getTime() + 3 * 86400000 + 2 * 3600000),
        expectedReturnTime: new Date(lastWeek.getTime() + 3 * 86400000),
        isLate: true,
      },
      {
        studentId: studentMap['REG2022001']._id,
        requestId: createdRequests[5]._id,
        verifiedBy: userMap['security1@campusgate.edu']._id,
        outTime: new Date(now.getTime() - 30 * 60000),
        expectedReturnTime: new Date(now.getTime() + 90 * 60000),
      },
    ]);

    // Mark Deepa as currently outside
    await Student.findByIdAndUpdate(studentMap['REG2022001']._id, {
      isCurrentlyOutside: true,
      activeRequestId: createdRequests[5]._id,
    });

    // Create guest entries
    console.log('Creating guest entries...');
    await GuestEntry.create([
      {
        name: 'Mr. Rajendran',
        phone: '9876500001',
        address: '14, Park Avenue, Chennai',
        vehicleNo: 'TN01AA1111',
        vehicleType: 'car',
        purpose: 'Meeting with Principal',
        visitingPerson: 'Principal Dr. Murugesan',
        department: 'Administration',
        entryTime: new Date(now.getTime() - 2 * 3600000),
        exitTime: new Date(now.getTime() - 30 * 60000),
        status: 'exited',
        loggedBy: userMap['security1@campusgate.edu']._id,
      },
      {
        name: 'Mrs. Kavitha Suresh',
        phone: '9876500002',
        address: '5, Rose Street, Coimbatore',
        vehicleNo: 'TN02BB2222',
        vehicleType: 'bike',
        purpose: 'Parent meeting - academic discussion',
        visitingPerson: 'Dr. Ramesh Kumar',
        department: 'Computer Science',
        entryTime: new Date(now.getTime() - 45 * 60000),
        status: 'inside',
        loggedBy: userMap['security2@campusgate.edu']._id,
      },
      {
        name: 'Amazon Delivery',
        phone: '9876500003',
        address: 'Amazon Fulfilment Centre, Chennai',
        vehicleNo: 'TN03CC3333',
        vehicleType: 'van',
        purpose: 'Package delivery to hostel block',
        visitingPerson: 'Hostel Warden',
        department: 'Hostel',
        entryTime: new Date(now.getTime() - 20 * 60000),
        status: 'inside',
        loggedBy: userMap['security1@campusgate.edu']._id,
      },
    ]);

    // Create bus logs for today
    console.log('Creating bus logs...');
    const [bus1, bus2] = createdBuses;
    await BusLog.create([
      {
        busId: bus1._id,
        logDate: now,
        actualArrival: new Date(now.setHours(8, 5, 0, 0)),   // 5 min late
        actualDeparture: new Date(now.setHours(17, 35, 0, 0)), // 5 min late
        arrivalDelay: 5,
        departureDelay: 5,
        passengerCount: 42,
        loggedBy: userMap['security1@campusgate.edu']._id,
        notes: 'Minor traffic delay on main road',
      },
      {
        busId: bus2._id,
        logDate: now,
        actualArrival: new Date(now.setHours(8, 15, 0, 0)),  // on time
        passengerCount: 38,
        loggedBy: userMap['security2@campusgate.edu']._id,
      },
    ]);

    console.log('\n✅ Database seeded successfully!\n');
    console.log('═'.repeat(50));
    console.log('📋 LOGIN CREDENTIALS');
    console.log('═'.repeat(50));
    console.log('Role        | Email                          | Password');
    console.log('─'.repeat(50));
    console.log('Admin       | admin@campusgate.edu           | Admin@123');
    console.log('Staff       | staff1@campusgate.edu          | Staff@123');
    console.log('Staff       | staff2@campusgate.edu          | Staff@123');
    console.log('Security    | security1@campusgate.edu       | Security@123');
    console.log('Security    | security2@campusgate.edu       | Security@123');
    console.log('Parent      | parent1@campusgate.edu         | Parent@123');
    console.log('Parent      | parent2@campusgate.edu         | Parent@123');
    console.log('Parent      | parent3@campusgate.edu         | Parent@123');
    console.log('Student(H)  | student1@campusgate.edu        | Student@123  (Hosteller)');
    console.log('Student(H)  | student2@campusgate.edu        | Student@123  (Hosteller)');
    console.log('Student(D)  | student3@campusgate.edu        | Student@123  (Day Scholar)');
    console.log('Student(D)  | student4@campusgate.edu        | Student@123  (Day Scholar)');
    console.log('Student(H)  | student5@campusgate.edu        | Student@123  (Hosteller)');
    console.log('═'.repeat(50));

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err.message);
    process.exit(1);
  }
};

// Handle --destroy flag to just clear the DB
if (process.argv[2] === '--destroy') {
  (async () => {
    await connectDB();
    await Promise.all([
      User.deleteMany(), Student.deleteMany(), Request.deleteMany(),
      GateLog.deleteMany(), GuestEntry.deleteMany(), Bus.deleteMany(), BusLog.deleteMany(),
    ]);
    console.log('✅ Database cleared!');
    process.exit(0);
  })();
} else {
  seedDatabase();
}
