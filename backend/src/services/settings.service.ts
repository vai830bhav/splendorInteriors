import { StoreSettingModel } from '../models/index.js';
import { isCloudinaryConfigured } from '../config/env.js';

export const DEFAULT_STORE_SETTINGS: Record<string, string> = {
  businessName: 'Splendor Interiors',
  businessAddress:
    '89-25-31/3, Beside SBI, Sai Nagar, Morampudi, Rajamahendravaram, Andhra Pradesh, India.',
  instagramHandle: 'splendor_interior_rjy',
  instagramUrl: 'https://www.instagram.com/splendor_interior_rjy/',
  primaryWhatsappName: 'Chinni',
  primaryWhatsappNumber: '8341162234',
  contactsJson: JSON.stringify([
    { name: 'Chinni', phone: '8341162234', role: 'Design & Sales Lead' },
    { name: 'Sudhakar', phone: '9866237360', role: 'Furniture & Custom Orders' },
    { name: 'Manohar', phone: '9491115400', role: 'Interior Projects & Delivery' },
  ]),
  businessHoursJson: JSON.stringify([
    { day: 'Monday - Saturday', hours: '10:00 AM - 8:30 PM' },
    { day: 'Sunday', hours: '11:00 AM - 6:00 PM' },
  ]),
  announcementText:
    'Visit Our Morampudi Showroom in Rajamahendravaram · Call or WhatsApp 8341162234 for Custom Quotes',
  heroHeadline: 'Transform Your House Into Your Dream Home',
  heroSubtitle:
    'Discover elegant furniture and beautiful interiors crafted for your lifestyle.',
  aboutStory:
    'Founded in Rajamahendravaram, Splendor Interiors brings together heirloom-grade teak and engineered craftsmanship, bespoke upholstery, and turnkey residential and commercial interior design. From statement living room sofas to complete modular kitchens and wardrobes, every detail is tailored to Indian homes.',
  testimonialsJson: JSON.stringify([
    {
      name: 'Raghavendra Rao',
      location: 'Morampudi, Rajamahendravaram',
      project: '3BHK Living & Modular Kitchen (Sample Client Showcase)',
      quote:
        'Splendor Interiors helped us select a custom teak sofa set and completed our modular kitchen on schedule with clean finishing.',
    },
    {
      name: 'Lakshmi Narayana',
      location: 'Danavaipeta, Rajamahendravaram',
      project: 'Master Bedroom & Wardrobes (Sample Client Showcase)',
      quote:
        'From measurements at our home to installation, Chinni and the team guided us on wood finishes and fabric shades effortlessly.',
    },
    {
      name: 'Srinivas & Deepika',
      location: 'Kakinada, Andhra Pradesh',
      project: 'Dining & Lighting Package (Sample Client Showcase)',
      quote:
        'The six-seater marble-top dining set looks timeless in our home, and the delivery team handled placement with great care.',
    },
  ]),
};

export async function getAllSettingsMap(): Promise<Record<string, string>> {
  const rows = await StoreSettingModel.find().lean();
  const map: Record<string, string> = { ...DEFAULT_STORE_SETTINGS };
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return map;
}

export async function getPublicConfig() {
  const settings = await getAllSettingsMap();
  return {
    businessName: settings.businessName,
    businessAddress: settings.businessAddress,
    instagramHandle: settings.instagramHandle,
    instagramUrl: settings.instagramUrl,
    primaryWhatsappName: settings.primaryWhatsappName,
    primaryWhatsappNumber: settings.primaryWhatsappNumber,
    contacts: safeJsonParse(settings.contactsJson, []),
    businessHours: safeJsonParse(settings.businessHoursJson, []),
    announcementText: settings.announcementText,
    heroHeadline: settings.heroHeadline,
    heroSubtitle: settings.heroSubtitle,
    aboutStory: settings.aboutStory,
    testimonials: safeJsonParse(settings.testimonialsJson, []),
    storage: {
      cloudinaryConfigured: isCloudinaryConfigured,
    },
  };
}

function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
