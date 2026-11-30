/**
 * Seed script for the BFCN gallery.
 *
 * Run: node scripts/seedGallery.js
 *
 * Creates 10 starter gallery records so the admin Gallery page and the
 * public gallery have real content to display. Safe to re-run — records
 * are matched by title and skipped if they already exist.
 */

const connectDB = require('../connection/mongoose.connection');
const galleryModel = require('../models/gallery.model');
const logger = require('../utils/logger');

const GALLERY_ITEMS = [
  {
    title: '2025 Youth Leadership Summit Opening',
    caption:
      'Group photo at the annual youth summit opening ceremony, bringing together young leaders from across Nigeria.',
    type: 'Image',
    category: 'Events',
    altText: 'Group photo of smiling youth summit attendees',
    credits: 'BFCN Media Team',
    uploadedBy: 'Fatima Hassan',
    tags: ['youth', 'summit', '2025', 'abuja'],
    images: ['https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=70'],
    views: 1450,
    likes: 218,
    status: 'published',
    uploadDate: new Date('2025-10-01'),
  },
  {
    title: 'Free Medical Outreach — Lagos Mainland',
    caption:
      'Volunteer doctors attending to community members during the free medical outreach programme.',
    type: 'Image',
    category: 'Outreach',
    altText: 'Doctors attending to a patient at a free medical outreach',
    credits: 'Dr. Joy Nwosu',
    uploadedBy: 'Dr. Joy Nwosu',
    tags: ['healthcare', 'lagos', 'outreach'],
    images: ['https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=70'],
    views: 2240,
    likes: 312,
    status: 'published',
    uploadDate: new Date('2025-09-28'),
  },
  {
    title: 'BFCN Centre Building — New Wing Commissioning',
    caption:
      'Ribbon-cutting ceremony for the new community learning centre wing, expanding access to skills training.',
    type: 'Image',
    category: 'Projects',
    altText: 'Ribbon cutting ceremony for the new community centre wing',
    credits: 'Chinedu Okoro',
    uploadedBy: 'Chinedu Okoro',
    tags: ['infrastructure', 'centre', 'building'],
    images: ['https://images.unsplash.com/photo-1604480133117-2e4d792723d0?auto=format&fit=crop&w=1200&q=70'],
    views: 3100,
    likes: 540,
    status: 'published',
    uploadDate: new Date('2025-09-15'),
  },
  {
    title: 'Skills Acquisition — Tailoring Class Highlights',
    caption:
      'Highlights from week 3 of the skills acquisition tailoring programme for young women in the community.',
    type: 'Video',
    category: 'Programmes',
    altText: 'Video highlights of a tailoring skills class',
    credits: 'Aisha Yakubu',
    uploadedBy: 'Aisha Yakubu',
    tags: ['skills', 'tailoring', 'youth'],
    images: ['https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=70'],
    views: 890,
    likes: 145,
    status: 'published',
    uploadDate: new Date('2025-09-01'),
  },
  {
    title: 'Community Town Hall Meeting — Port Harcourt',
    caption:
      'Wide shot of attendees at the quarterly community town hall discussing local development priorities.',
    type: 'Image',
    category: 'Community',
    altText: 'Crowd attending a community town hall meeting',
    credits: 'Grace Adeyemi',
    uploadedBy: 'Grace Adeyemi',
    tags: ['townhall', 'port-harcourt', 'meeting'],
    images: ['https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=70'],
    views: 1680,
    likes: 192,
    status: 'published',
    uploadDate: new Date('2025-08-25'),
  },
  {
    title: 'Women in Agribusiness Farm Visit',
    caption:
      'Visit to the cooperative farm where women in agribusiness grow and sell crops to support their families.',
    type: 'Image',
    category: 'Projects',
    altText: 'Women working together on a cooperative farm',
    credits: 'Halima Bello',
    uploadedBy: 'Halima Bello',
    tags: ['agriculture', 'women', 'farm'],
    images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=70'],
    views: 2600,
    likes: 420,
    status: 'published',
    uploadDate: new Date('2025-08-10'),
  },
  {
    title: 'Back-to-School Scholarship Awards',
    caption:
      'Scholarship recipients receiving school kits and tuition support ahead of the new academic session.',
    type: 'Image',
    category: 'Programmes',
    altText: 'Students receiving scholarship awards and school kits',
    credits: 'BFCN Media Team',
    uploadedBy: 'Fatima Hassan',
    tags: ['education', 'scholarship', 'students'],
    images: ['https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1200&q=70'],
    views: 1980,
    likes: 356,
    status: 'published',
    uploadDate: new Date('2025-09-20'),
  },
  {
    title: 'Clean Water Borehole Handover',
    caption:
      'Handover of a newly drilled borehole providing clean, safe drinking water to a rural community.',
    type: 'Image',
    category: 'Projects',
    altText: 'Community members celebrating a new water borehole',
    credits: 'Ibrahim Musa',
    uploadedBy: 'Ibrahim Musa',
    tags: ['water', 'infrastructure', 'rural'],
    images: ['https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=70'],
    views: 2870,
    likes: 489,
    status: 'published',
    uploadDate: new Date('2025-08-30'),
  },
  {
    title: 'Annual Charity Run — Lagos',
    caption:
      'Runners taking part in the annual charity run to raise funds for community education programmes.',
    type: 'Image',
    category: 'Events',
    altText: 'Runners participating in an annual charity run',
    credits: 'Kelechi Obi',
    uploadedBy: 'Kelechi Obi',
    tags: ['charity', 'run', 'lagos', 'fundraiser'],
    images: ['https://images.unsplash.com/photo-1508609349937-5ec4ae374ebf?auto=format&fit=crop&w=1200&q=70'],
    views: 1340,
    likes: 205,
    status: 'published',
    uploadDate: new Date('2025-07-18'),
  },
  {
    title: 'Digital Literacy Bootcamp for Teens',
    caption:
      'Teenagers learning computer and digital skills at the BFCN digital literacy bootcamp.',
    type: 'Image',
    category: 'Training',
    altText: 'Teenagers learning computer skills at a digital bootcamp',
    credits: 'Blessing Eze',
    uploadedBy: 'Blessing Eze',
    tags: ['digital', 'training', 'teens', 'ict'],
    images: ['https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=70'],
    views: 1720,
    likes: 298,
    status: 'published',
    uploadDate: new Date('2025-07-05'),
  },
];

const seedGallery = async () => {
  try {
    const connected = await connectDB();
    if (!connected) {
      console.error('❌ Cannot seed gallery: database not connected.');
      process.exit(1);
    }

    console.log('🖼️  Starting gallery seeding...\n');

    let created = 0;
    let skipped = 0;

    for (const item of GALLERY_ITEMS) {
      try {
        const existing = await galleryModel.findOne({ title: item.title });
        if (existing) {
          console.log(`  ⏭️  "${item.title}" already exists, skipping.`);
          skipped++;
          continue;
        }

        await galleryModel.create(item);
        console.log(`  ✅ Created: "${item.title}"`);
        created++;
      } catch (err) {
        console.error(`  ❌ Failed to create "${item.title}":`, err.message);
      }
    }

    console.log(`\n🖼️  Seeding complete: ${created} created, ${skipped} skipped.`);

    await new Promise((resolve) => setTimeout(resolve, 500));
    process.exit(0);
  } catch (error) {
    logger.error('Failed to seed gallery:', error);
    console.error('❌ Gallery seeding failed:', error.message);
    process.exit(1);
  }
};

// Hard timeout so the script cannot hang forever.
setTimeout(() => {
  console.error('⚠️  Gallery seeding timeout - forcing exit');
  process.exit(1);
}, 30000);

seedGallery();
