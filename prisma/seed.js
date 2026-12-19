// Safe to run again: it only adds what is missing and never overwrites your edits.
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const defaults = require('../lib/defaults.json');
const prisma = new PrismaClient();

const CATS = [
  ['Smart Door Locks', 'smart-door-locks'], ['Hotel Door Locks', 'hotel-door-locks'], ['Switches & Plugs', 'switches-plugs'],
  ['Cameras & CCTV', 'cameras-cctv'], ['Smart Lighting', 'smart-lighting'], ['Hubs & Voice Assistants', 'hubs-voice-assistants'],
  ['Cleaning Robots', 'cleaning-robots'], ['Smart Bladeless Fan', 'smart-bladeless-fan'], ['Smart Trash Bin', 'smart-trash-bin'],
  ['Smart Health', 'smart-health'], ['Smart Gadgets', 'smart-gadgets'], ['Smart Devices & Accessories', 'smart-devices-accessories'], ['Smart Energy', 'smart-energy'],
];

const P = (title, body) => JSON.stringify([{ id: 1, layout: 'text', heading: title, text: body }]);
const PAGES = [
  ['home', 'Home', null],
  ['shop', 'Shop', null],
  ['about', 'About Us', P('About us', 'Write your company story here: who you are, when you started, what you do and why customers trust you. Edit this page from Admin > Pages.')],
  ['experience', 'Experience RoyalGuardBD', P('Experience RoyalGuardBD', 'Tell visitors how they can see the products in action: your showroom, demo visits, or video walkthroughs.')],
  ['contact', 'Contact', null],
  ['book-meeting', 'Book a Meeting', P('Book a free consultation', 'Choose a date and time and our team will confirm your meeting by phone.')],
  ['support', 'Support Request', P('We are here to help', 'Describe the problem with your device and our support team will contact you.')],
  ['career', 'Career', P('Join our team', 'Tell us about yourself and the role you are interested in.')],
  ['affiliates', 'Affiliates', P('Affiliate program', 'Earn by recommending our products. Fill in the form below and we will send you the details.')],
  ['transparency', 'Transparency', P('Our commitment to transparency', 'Explain your pricing, warranty, installation and after-sales policy in plain words.')],
  ['privacy', 'Privacy Policy', P('Privacy Policy', 'Replace this text with your own privacy policy.')],
  ['terms', 'Terms & Conditions', P('Terms & Conditions', 'Replace this text with your own terms and conditions.')],
  ['refund', 'Return & Refund Policy', P('Return & Refund Policy', 'Replace this text with your own return and refund policy.')],
];

const MENU = [
  ['Products', '/shop', 'header', null], ['Compare', '/compare', 'header', null], ['Experience RoyalGuardBD', '/experience-royalguardbd', 'header', null],
  ['About Us', '/about', 'header', 'About'], ['Privacy Policy', '/privacy', 'header', 'About'], ['Terms and Conditions', '/terms', 'header', 'About'], ['Return & Refund Policy', '/refund', 'header', 'About'],
  ['Transparency', '/transparency', 'header', null], ['Contact', '/contact', 'header', null],
  ['About Us', '/about', 'footerQuick', null], ['Transparency', '/transparency', 'footerQuick', null], ['Career', '/career', 'footerQuick', null], ['Affiliates', '/affiliates', 'footerQuick', null],
  ['Book a Meeting', '/book-meeting', 'footerSupport', null], ['Support Request', '/support', 'footerSupport', null], ['Contact Us', '/contact', 'footerSupport', null], ['Track Order', '/track', 'footerSupport', null],
  ['Terms & Conditions', '/terms', 'footerLegal', null], ['Privacy Policy', '/privacy', 'footerLegal', null], ['Return & Refund Policy', '/refund', 'footerLegal', null],
];

const STATS = [['1,000+', 'Happy clients'], ['100+', 'Smart devices'], ['Free', 'Consultation'], ['DIY & Tailored', 'Solutions']];
const FEATURES = [
  ['Our own team', 'Installation and support are handled by our own trained technicians, not third parties.'],
  ['Vetted products', 'Every device is tested before we sell it, so you only get products we trust.'],
  ['Proper installation', 'We install, configure and demonstrate everything before we leave.'],
  ['After-sales support', 'Warranty and after-sales help are one phone call away.'],
];
const FAQS = [
  ['Who installs and supports the product?', 'Our own team installs every product and handles after-sales support. Edit this answer in Admin > FAQ.'],
  ['What warranty do I get?', 'Write your warranty terms here.'],
  ['Can I see the product before buying?', 'Write about your showroom or demo visits here.'],
  ['Do you offer free consultation?', 'Yes. Book a meeting and we will recommend the right products for your home.'],
  ['How do I get support after installation?', 'Use the Support Request page or call our hotline.'],
];

async function main() {
  const email = process.env.ADMIN_EMAIL || 'admin@royalguardbd.com';
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error('Set ADMIN_PASSWORD in .env first');
  await prisma.admin.upsert({ where: { email }, update: {}, create: { email, password: await bcrypt.hash(password, 10) } });

  for (const [key, value] of Object.entries(defaults)) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value: String(value) } });
  }
  for (const [slug, title, sections] of PAGES) {
    await prisma.page.upsert({ where: { slug }, update: {}, create: { slug, title, sections } });
  }
  if ((await prisma.menuItem.count()) === 0) {
    for (const [i, [label, link, area, groupName]] of MENU.entries()) await prisma.menuItem.create({ data: { label, link, area, groupName, sortOrder: i } });
  }
  // Experience page moved from /experience to /experience-royalguardbd
  await prisma.menuItem.updateMany({ where: { link: '/experience' }, data: { link: '/experience-royalguardbd' } });
  if (!(await prisma.setting.findUnique({ where: { key: 'menuV2' } }))) {
    const order = [['Products', '/shop'], ['Compare', '/compare'], ['Experience RoyalGuardBD', '/experience-royalguardbd'], ['Videos', '/videos'], ['About', null], ['Transparency', '/transparency'], ['Contact', '/contact'], ['Support Request', '/support'], ['Career', '/career'], ['Affiliates', '/affiliates']];
    for (const [i, [label, link]] of order.entries()) {
      const where = link ? { area: 'header', link, groupName: null } : { area: 'header', groupName: 'About' };
      const r = await prisma.menuItem.updateMany({ where, data: { sortOrder: i } });
      if (!r.count && link) await prisma.menuItem.create({ data: { label, link, area: 'header', sortOrder: i } });
    }
    await prisma.setting.create({ data: { key: 'menuV2', value: '1' } });
  }
  if ((await prisma.stat.count()) === 0) for (const [i, [value, label]] of STATS.entries()) await prisma.stat.create({ data: { value, label, sortOrder: i } });
  if ((await prisma.feature.count()) === 0) for (const [i, [title, text]] of FEATURES.entries()) await prisma.feature.create({ data: { title, text, sortOrder: i } });
  if ((await prisma.faq.count()) === 0) for (const [i, [question, answer]] of FAQS.entries()) await prisma.faq.create({ data: { question, answer, sortOrder: i } });

  if ((await prisma.category.count()) === 0) {
    for (let i = 0; i < CATS.length; i++) {
      const [name, slug] = CATS[i];
      const cat = await prisma.category.create({ data: { name, slug, sortOrder: i, focusKeyword: name.toLowerCase() + ' bangladesh', metaTitle: `${name} in Bangladesh | RoyalGuardBD`.slice(0, 60), metaDescription: `Buy ${name.toLowerCase()} in Bangladesh with professional installation and after-sales support from RoyalGuardBD.`.slice(0, 160) } });
      if (process.env.SEED_DEMO === 'false' || i > 2) continue;
      for (let n = 1; n <= 3; n++) {
        const price = 4000 + n * 1500;
        await prisma.product.create({
          data: {
            name: `Demo ${name.replace(/s$/, '')} ${n}`, slug: `${slug}-demo-${n}`, price, oldPrice: n === 2 ? Math.round(price * 1.15) : null,
            brand: 'RoyalGuardBD', stock: 20, categoryId: cat.id, isFeatured: i === 0, isTrending: n === 1,
            imageAlt: `Demo ${name.toLowerCase()} ${n}`, focusKeyword: name.toLowerCase(),
            description: 'This is a demo product. Edit or delete it from Admin > Products and add your real products with photos, price and SEO fields.',
          },
        });
      }
    }
  }
  if ((await prisma.job.count()) === 0) await prisma.job.create({ data: {
    title: 'Cinematographer', slug: 'cinematographer', department: 'Creative / Marketing', type: 'Full-time', location: 'Mohammadpur, Dhaka',
    experience: '2-5 years in professional cinematography, TVC, commercial or branded content production', salary: 'Negotiable, based on experience and skills', deadline: 'Open until filled',
    body: '## Role Overview\nTurn stories into stunning visuals.\n## Key Responsibilities\nTake ownership of cinematography for TVCs, commercials and product films.\nPlan shot sizes, camera angles, lenses and movements.\n## Required Skills & Qualifications\nProven experience with a strong portfolio.\n## Additional Skills\nAdobe After Effects (mandatory).',
    questions: 'Years of professional cinematography experience | number\nProfessional cinema cameras you have operated | multi | Sony FX6 / FX9, Sony VENICE, ARRI, RED, Blackmagic Cinema, Other\nAdobe After Effects level | select | Beginner, Intermediate, Advanced\nEditing tools you use | multi | Adobe Premiere Pro, CapCut, DaVinci Resolve, Final Cut Pro, Other\nExpected monthly salary (BDT) | number\nEarliest start date | date',
  } });
  console.log(`Seed done. Admin login: ${email}`);
}
main().finally(() => prisma.$disconnect());
