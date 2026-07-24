// Run with: npm run seed
// Creates a default admin (if one doesn't exist) and a handful of sample leads.
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Admin = require('../models/Admin');
const Lead = require('../models/Lead');

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

const sampleLeads = [
  {
    name: 'Arjun Kumar',
    email: 'arjun.kumar@example.com',
    phone: '9876543210',
    company: 'Kumar Textiles',
    source: 'Website',
    message: 'Interested in bulk pricing for the automation package.',
    status: 'New',
    priority: 'High',
    assignedTo: 'Admin',
    createdAt: daysAgo(1),
  },
  {
    name: 'Priya Raman',
    email: 'priya.raman@example.com',
    phone: '9876500011',
    company: 'Raman Auto Components',
    source: 'Referral',
    message: 'Referred by an existing client, wants a demo.',
    status: 'Contacted',
    priority: 'Medium',
    assignedTo: 'Admin',
    createdAt: daysAgo(6),
  },
  {
    name: 'Sundar Vel',
    email: 'sundar.vel@example.com',
    phone: '9876511122',
    company: 'Vel Engineering Works',
    source: 'Event',
    message: 'Met at the MSME Expo, follow up needed.',
    status: 'Qualified',
    priority: 'High',
    assignedTo: 'Admin',
    followUpDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    createdAt: daysAgo(15),
  },
  {
    name: 'Meena Iyer',
    email: 'meena.iyer@example.com',
    phone: '9876522233',
    company: 'Iyer Foods Pvt Ltd',
    source: 'LinkedIn',
    message: 'Saw the LinkedIn post, wants pricing details.',
    status: 'Converted',
    priority: 'Medium',
    assignedTo: 'Admin',
    createdAt: daysAgo(40),
  },
  {
    name: 'Karthik Babu',
    email: 'karthik.babu@example.com',
    phone: '9876533344',
    company: '',
    source: 'Cold Call',
    message: 'Not interested at the moment.',
    status: 'Lost',
    priority: 'Low',
    assignedTo: 'Unassigned',
    createdAt: daysAgo(50),
  },
  {
    name: 'Divya Shankar',
    email: 'divya.shankar@example.com',
    phone: '9876544455',
    company: 'Shankar Plastics',
    source: 'Facebook',
    message: 'Wants a callback about the IoT retrofit kit.',
    status: 'New',
    priority: 'Medium',
    assignedTo: 'Unassigned',
    followUpDate: daysAgo(-1),
    createdAt: daysAgo(0),
  },
  {
    name: 'Ramesh Chandran',
    email: 'ramesh.chandran@example.com',
    phone: '9876555566',
    company: 'Chandran Forge Works',
    source: 'Instagram',
    message: 'Interested in the welding monitor pilot.',
    status: 'Contacted',
    priority: 'High',
    assignedTo: 'Admin',
    followUpDate: daysAgo(-2),
    createdAt: daysAgo(70),
  },
  {
    name: 'Lakshmi Narayan',
    email: 'lakshmi.narayan@example.com',
    phone: '9876566677',
    company: 'Narayan Exports',
    source: 'Email',
    message: 'Requested a proposal via email.',
    status: 'Qualified',
    priority: 'Medium',
    assignedTo: 'Admin',
    followUpDate: daysAgo(1),
    createdAt: daysAgo(90),
  },
];

const seed = async () => {
  await connectDB();

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@minicrm.com').toLowerCase();
  const existingAdmin = await Admin.findOne({ email: adminEmail });

  if (!existingAdmin) {
    await Admin.create({
      name: process.env.ADMIN_NAME || 'Admin',
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'Admin@123',
      role: 'superadmin',
    });
    console.log(`Created default admin: ${adminEmail}`);
  } else {
    console.log('Default admin already exists, skipping.');
  }

  for (const leadData of sampleLeads) {
    const exists = await Lead.findOne({ email: leadData.email });
    if (!exists) {
      await Lead.create(leadData);
      console.log(`Created sample lead: ${leadData.name}`);
    }
  }

  console.log('Seeding complete.');
  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
