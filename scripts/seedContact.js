/**
 * Seed script for BFCN contact messages.
 *
 * Run: node scripts/seedContact.js
 *
 * Creates 10 starter contact submissions (from different users) so the admin
 * Contact page has real content to work with. Safe to re-run — records are
 * matched by email and skipped if they already exist.
 */

const connectDB = require('../connection/mongoose.connection');
const contactModel = require('../models/contact.model');
const logger = require('../utils/logger');

const CONTACTS = [
  {
    fullname: 'Sarah Johnson',
    email: 'sarah.johnson@example.com',
    phone: '+234 801 234 5678',
    subject: 'Partnership Opportunity',
    message:
      "I represent a local NGO interested in collaborating on community health initiatives. We have resources and expertise that could complement BFCN's work in rural healthcare delivery.",
    category: 'Partnership',
    priority: 'High',
    status: 'Unread',
  },
  {
    fullname: 'Michael Adebayo',
    email: 'michael.adebayo@gmail.com',
    phone: '+234 802 345 6789',
    subject: 'Volunteer Application',
    message:
      "I am a recent graduate with a degree in Environmental Science and would like to volunteer for BFCN's environmental conservation projects. I have experience in tree planting and waste management programs.",
    category: 'Volunteer',
    priority: 'Medium',
    status: 'Read',
  },
  {
    fullname: 'Dr. Fatima Bello',
    email: 'fatima.bello@hospital.ng',
    phone: '+234 803 456 7890',
    subject: 'Medical Equipment Donation',
    message:
      "Our hospital is upgrading equipment and we have several medical devices that are still functional. We would like to donate these to support BFCN's health initiatives in underserved communities.",
    category: 'Donation',
    priority: 'High',
    status: 'Replied',
  },
  {
    fullname: 'Kemi Ogundimu',
    email: 'kemi.ogundimu@yahoo.com',
    phone: '+234 804 567 8901',
    subject: 'Event Feedback',
    message:
      'I attended the recent youth leadership workshop and wanted to share my positive experience. The program was well-organized and the content was very relevant. I would like to suggest some additional topics for future workshops.',
    category: 'Feedback',
    priority: 'Low',
    status: 'Read',
  },
  {
    fullname: 'Tunde Bakare',
    email: 'tunde.bakare@example.com',
    phone: '+234 805 678 9012',
    subject: 'Grant Application Support',
    message:
      'I am working on a community development project and need guidance on grant applications. Can BFCN provide mentorship or resources to help with the application process for funding opportunities?',
    category: 'Support',
    priority: 'Medium',
    status: 'Unread',
  },
  {
    fullname: 'Mrs. Adenike Salako',
    email: 'adenike.salako@school.edu.ng',
    phone: '+234 806 789 0123',
    subject: 'School Partnership Proposal',
    message:
      'I am the principal of a local primary school and would like to discuss a partnership with BFCN for educational programs. We are particularly interested in the digital literacy training for our students and teachers.',
    category: 'Partnership',
    priority: 'Medium',
    status: 'Archived',
  },
  {
    fullname: 'Emeka Nwosu',
    email: 'emeka.nwosu@example.com',
    phone: '+234 807 890 1234',
    subject: 'Volunteer Training Schedule',
    message:
      'Could you share the schedule for the upcoming volunteer orientation? I would like to plan ahead and make sure I can attend all the sessions.',
    category: 'Volunteer',
    priority: 'Low',
    status: 'Unread',
  },
  {
    fullname: 'Aisha Abdullahi',
    email: 'aisha.abdullahi@example.com',
    phone: '+234 808 901 2345',
    subject: 'Monthly Donation Setup',
    message:
      'I would like to set up a recurring monthly donation to support the education fund. Please let me know the available options and how to get started.',
    category: 'Donation',
    priority: 'Medium',
    status: 'Replied',
  },
  {
    fullname: 'Grace Okonkwo',
    email: 'grace.okonkwo@example.com',
    phone: '+234 809 012 3456',
    subject: 'Request for Programme Details',
    message:
      'Please send me more information about the skills acquisition programme, including the duration, cost and application requirements.',
    category: 'Support',
    priority: 'Medium',
    status: 'Read',
  },
  {
    fullname: 'Ibrahim Musa',
    email: 'ibrahim.musa@example.com',
    phone: '+234 810 123 4567',
    subject: 'Feedback on Medical Outreach',
    message:
      'The free medical outreach in our community was extremely helpful. Thank you to the entire BFCN team. I would love to volunteer for the next edition.',
    category: 'Feedback',
    priority: 'Low',
    status: 'Read',
  },
];

const seedContact = async () => {
  try {
    const connected = await connectDB();
    if (!connected) {
      console.error('❌ Cannot seed contacts: database not connected.');
      process.exit(1);
    }

    console.log('📨 Starting contact seeding...\n');

    let created = 0;
    let skipped = 0;

    for (const contact of CONTACTS) {
      try {
        const existing = await contactModel.findOne({ email: contact.email });
        if (existing) {
          console.log(`  ⏭️  "${contact.email}" already exists, skipping.`);
          skipped++;
          continue;
        }

        await contactModel.create(contact);
        console.log(`  ✅ Created: "${contact.fullname}" <${contact.email}>`);
        created++;
      } catch (err) {
        console.error(`  ❌ Failed to create "${contact.email}":`, err.message);
      }
    }

    console.log(`\n📨 Seeding complete: ${created} created, ${skipped} skipped.`);

    await new Promise((resolve) => setTimeout(resolve, 500));
    process.exit(0);
  } catch (error) {
    logger.error('Failed to seed contacts:', error);
    console.error('❌ Contact seeding failed:', error.message);
    process.exit(1);
  }
};

// Hard timeout so the script cannot hang forever.
setTimeout(() => {
  console.error('⚠️  Contact seeding timeout - forcing exit');
  process.exit(1);
}, 30000);

seedContact();
