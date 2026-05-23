require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const slugify = require('slugify');

const User = require('./src/models/User');
const Category = require('./src/models/Category');
const Gig = require('./src/models/Gig');
const GigPackage = require('./src/models/GigPackage');
const GigMedia = require('./src/models/GigMedia');
const ProviderProfile = require('./src/models/ProviderProfile');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Category.deleteMany(), Gig.deleteMany(), GigPackage.deleteMany(), GigMedia.deleteMany(), ProviderProfile.deleteMany()]);

  const [adminUser, modUser, p1, p2, p3, c1, c2, c3] = await Promise.all([
    User.create({ name: 'Admin User', email: 'admin@adflow.com', password_hash: 'Admin123!', role: 'admin' }),
    User.create({ name: 'Moderator Ali', email: 'mod@adflow.com', password_hash: 'Mod123!', role: 'moderator' }),
    User.create({ name: 'Sara Khan', email: 'sara@provider.com', password_hash: 'Pass123!', role: 'provider' }),
    User.create({ name: 'Ahmed Raza', email: 'ahmed@provider.com', password_hash: 'Pass123!', role: 'provider' }),
    User.create({ name: 'Fatima Malik', email: 'fatima@provider.com', password_hash: 'Pass123!', role: 'provider' }),
    User.create({ name: 'Client One', email: 'client1@adflow.com', password_hash: 'Pass123!', role: 'client' }),
    User.create({ name: 'Client Two', email: 'client2@adflow.com', password_hash: 'Pass123!', role: 'client' }),
    User.create({ name: 'Client Three', email: 'client3@adflow.com', password_hash: 'Pass123!', role: 'client' }),
  ]);

  await Promise.all([
    ProviderProfile.create({ user_id: p1._id, display_name: 'Sara K.', business_name: 'Sara Designs', skills: ['Logo Design', 'Branding', 'Illustration'], city: 'Karachi', rating: 4.8, completed_orders: 42, is_verified: true }),
    ProviderProfile.create({ user_id: p2._id, display_name: 'Ahmed R.', business_name: 'CodeCraft', skills: ['React', 'Node.js', 'MongoDB'], city: 'Lahore', rating: 4.6, completed_orders: 31, is_verified: true }),
    ProviderProfile.create({ user_id: p3._id, display_name: 'Fatima M.', business_name: 'WriteRight', skills: ['Content Writing', 'SEO', 'Copywriting'], city: 'Islamabad', rating: 4.9, completed_orders: 58, is_verified: true }),
  ]);

  const categories = await Category.insertMany([
    { name: 'Graphic Design', slug: 'graphic-design' },
    { name: 'Web Development', slug: 'web-development' },
    { name: 'Content Writing', slug: 'content-writing' },
    { name: 'Digital Marketing', slug: 'digital-marketing' },
    { name: 'Video & Animation', slug: 'video-animation' },
  ]);
  const [design, dev, writing, marketing, video] = categories;

  const gigsData = [
    { provider_id: p1._id, title: 'Professional Logo Design for Your Brand', category_id: design._id, description: 'I will create a modern, professional logo that perfectly represents your brand identity. Includes unlimited revisions until you are 100% satisfied.', status: 'active', featured: true, rating_avg: 4.8 },
    { provider_id: p1._id, title: 'Eye-Catching Social Media Graphics Pack', category_id: design._id, description: 'Complete social media branding kit including covers, posts, and story templates for all major platforms.', status: 'active', rating_avg: 4.7 },
    { provider_id: p1._id, title: 'Custom Business Card Design', category_id: design._id, description: 'Professional, print-ready business card design that makes a lasting impression.', status: 'active', rating_avg: 4.6 },
    { provider_id: p1._id, title: 'Brand Identity Design Package', category_id: design._id, description: 'Complete brand identity including logo, color palette, typography, and brand guidelines document.', status: 'active', featured: true, rating_avg: 4.9 },
    { provider_id: p1._id, title: 'Flyer and Brochure Design', category_id: design._id, description: 'High-quality promotional flyers and brochures designed for print and digital distribution.', status: 'active', rating_avg: 4.5 },
    { provider_id: p2._id, title: 'Full Stack MERN Web Application', category_id: dev._id, description: 'I will build a complete full-stack web application using MongoDB, Express, React, and Node.js with authentication and deployment.', status: 'active', featured: true, rating_avg: 4.7 },
    { provider_id: p2._id, title: 'React.js Frontend Development', category_id: dev._id, description: 'Pixel-perfect React.js frontend development with responsive design, state management, and API integration.', status: 'active', rating_avg: 4.6 },
    { provider_id: p2._id, title: 'REST API Development with Node.js', category_id: dev._id, description: 'Secure and scalable REST API with JWT authentication, role-based access, and MongoDB.', status: 'active', rating_avg: 4.8 },
    { provider_id: p2._id, title: 'E-commerce Website Development', category_id: dev._id, description: 'Complete e-commerce solution with product catalog, cart, checkout, and payment integration.', status: 'active', rating_avg: 4.5 },
    { provider_id: p3._id, title: 'SEO-Optimized Blog Articles', category_id: writing._id, description: 'I will write engaging, SEO-optimized blog articles that rank on Google and drive organic traffic to your website.', status: 'active', featured: true, rating_avg: 4.9 },
    { provider_id: p3._id, title: 'Website Copywriting Services', category_id: writing._id, description: 'Compelling website copy that converts visitors into customers. Includes home, about, services, and contact pages.', status: 'active', rating_avg: 4.8 },
    { provider_id: p3._id, title: 'Product Descriptions for E-commerce', category_id: writing._id, description: 'Persuasive product descriptions that highlight benefits and drive sales on any e-commerce platform.', status: 'active', rating_avg: 4.7 },
    { provider_id: p3._id, title: 'Social Media Content Calendar', category_id: marketing._id, description: '30-day content calendar with captions, hashtags, and posting schedule for all your social platforms.', status: 'active', rating_avg: 4.6 },
    { provider_id: p1._id, title: 'YouTube Thumbnail Design', category_id: video._id, description: 'Click-worthy YouTube thumbnails that increase your CTR and channel growth. Bold, eye-catching designs.', status: 'active', rating_avg: 4.7 },
    { provider_id: p2._id, title: 'WordPress Website Setup and Customization', category_id: dev._id, description: 'Full WordPress setup with theme installation, customization, plugins, and SEO configuration.', status: 'active', rating_avg: 4.5 },
    { provider_id: p3._id, title: 'Press Release Writing', category_id: writing._id, description: 'Professional press releases that get picked up by media outlets. Newsworthy, formatted correctly.', status: 'active', rating_avg: 4.8 },
    { provider_id: p1._id, title: 'Infographic Design', category_id: design._id, description: 'Data-driven infographics that make complex information visually engaging and shareable.', status: 'submitted', rating_avg: 0 },
    { provider_id: p2._id, title: 'Mobile App UI Design', category_id: dev._id, description: 'Beautiful, user-friendly mobile app UI design with Figma prototypes and developer handoff.', status: 'draft', rating_avg: 0 },
  ];

  const gigs = await Gig.insertMany(gigsData.map(g => ({ ...g, slug: slugify(g.title, { lower: true, strict: true }) + '-' + Math.random().toString(36).substr(2, 5) })));

  const packageDefs = gigs.flatMap((gig) => [
    { gig_id: gig._id, name: 'basic', price: 20 + Math.floor(Math.random() * 30), delivery_days: 3, revisions: 2, features: ['Source file', 'High resolution', '2 revisions'] },
    { gig_id: gig._id, name: 'standard', price: 50 + Math.floor(Math.random() * 50), delivery_days: 5, revisions: 5, features: ['Source file', 'High resolution', '5 revisions', 'Print-ready'] },
    { gig_id: gig._id, name: 'premium', price: 100 + Math.floor(Math.random() * 100), delivery_days: 7, revisions: 999, features: ['Source file', 'High resolution', 'Unlimited revisions', 'Rush delivery', 'Commercial license'] },
  ]);
  await GigPackage.insertMany(packageDefs);

  const mediaItems = gigs.filter(g => g.status === 'active').map(gig => ({
    gig_id: gig._id,
    source_type: 'image',
    original_url: `https://picsum.photos/seed/${gig._id}/800/600`,
    thumbnail_url: `https://picsum.photos/seed/${gig._id}/400/300`,
    validation_status: 'valid',
  }));
  await GigMedia.insertMany(mediaItems);

  console.log('Seed complete!');
  console.log('Admin: admin@adflow.com / Admin123!');
  console.log('Moderator: mod@adflow.com / Mod123!');
  console.log('Provider: sara@provider.com / Pass123!');
  console.log('Client: client1@adflow.com / Pass123!');
  process.exit(0);
};

seed().catch((err) => { console.error(err); process.exit(1); });
