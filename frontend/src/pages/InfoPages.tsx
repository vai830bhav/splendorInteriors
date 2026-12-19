import { useState } from 'react';
import { Link } from 'react-router-dom';
import { RevealSection, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import {
  CheckCircle2,
  Clock,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useSEO } from '../hooks/useSEO';
import { buildCanonicalUrl } from '../config/siteConfig';
import {
  buildWhatsAppUrl,
  DEFAULT_WHATSAPP_MESSAGE,
  DEFAULT_WHATSAPP_NUMBER,
  FALLBACK_FURNITURE_IMAGE,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  onImageErrorFallback,
  resolveAssetUrl,
  SHOP_MAPS_EMBED_URL,
  SHOP_MAPS_URL,
} from '../lib/format';

export function AboutPage() {
  useSEO({
    title: 'About Us — Furniture & Interior Studio in Rajamahendravaram | Splendor Interiors',
    description:
      'Learn about Splendor Interiors in Morampudi, Rajamahendravaram, Andhra Pradesh — our teak craftsmanship, modular kitchens, wardrobes, and turnkey interior design services.',
    keywords:
      'about Splendor Interiors, furniture showroom Rajamahendravaram, Morampudi interior studio, custom teak furniture Andhra Pradesh',
    canonicalPath: '/about',
  });
  const { config } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12 sm:space-y-16">
      <RevealSection>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
        <div className="lg:col-span-6 space-y-4 sm:space-y-5">
          <p className="text-xs uppercase tracking-[0.2em] text-[#94743D] font-semibold">
            Our Story &amp; Craft
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1F1A17] leading-tight">
            Timeless Furniture &amp; Thoughtful Interiors in Rajamahendravaram
          </h1>
          <p className="text-sm sm:text-base text-[#4A3528] leading-relaxed">
            {config?.aboutStory ||
              'Founded in Rajamahendravaram, Splendor Interiors brings together heirloom-grade teak and engineered craftsmanship, bespoke upholstery, and turnkey residential and commercial interior design. From statement living room sofas to complete modular kitchens and wardrobes, every detail is tailored to Indian homes.'}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/products"
              className="inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-full bg-[#2C1E16] text-white text-xs font-semibold"
            >
              Explore Collections
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center px-6 py-3 min-h-[44px] rounded-full border border-[#D8CDBE] text-[#2C1E16] text-xs font-semibold"
            >
              Visit Our Showroom
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-2 gap-3 sm:gap-4">
          <img
            src={FALLBACK_FURNITURE_IMAGE}
            alt="Splendor Interiors Living Room"
            loading="lazy"
            decoding="async"
            onError={onImageErrorFallback}
            className="rounded-2xl sm:rounded-3xl aspect-[3/4] object-cover shadow-md w-full"
          />
          <img
            src={resolveAssetUrl('/images/modular-kitchen.jpg')}
            alt="Splendor Interiors Modular Kitchen"
            loading="lazy"
            decoding="async"
            onError={onImageErrorFallback}
            className="rounded-2xl sm:rounded-3xl aspect-[3/4] object-cover shadow-md mt-4 sm:mt-8 w-full"
          />
        </div>
      </div>
      </RevealSection>

      <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: 'Material Integrity',
            desc: 'We select kiln-dried seasoned timber, BWR/marine plywood, and high-density cushioning engineered for longevity.',
          },
          {
            title: 'End-to-End Execution',
            desc: 'From 3D space planning and ceiling lighting to wardrobes and loose furniture, one dedicated team oversees every stage.',
          },
          {
            title: 'Personal Showroom Guidance',
            desc: 'Speak directly with Chinni or Sudhakar at our Sai Nagar, Morampudi showroom for fabric and finish sampling.',
          },
        ].map((card) => (
          <StaggerItem key={card.title}>
            <div className="bg-white rounded-2xl border border-[#E3D9C8] p-7 space-y-2 h-full hover:border-[#B5945B]/60 hover:shadow-lg transition-all">
              <h2 className="font-display text-2xl font-semibold text-[#1F1A17]">{card.title}</h2>
              <p className="text-sm text-[#6E6259] leading-relaxed">{card.desc}</p>
            </div>
          </StaggerItem>
        ))}
      </StaggerGrid>

      <div className="pt-4 border-t border-[#E8DFD1]/70 flex justify-end">
        <p className="text-xs text-[#8E8278] text-right tracking-wide">
          Website Developed by Velumuri Vaibhav
        </p>
      </div>
    </div>
  );
}

export function ContactPage() {
  useSEO({
    title: 'Contact Us & Showroom Location — Rajamahendravaram | Splendor Interiors',
    description:
      'Visit Splendor Interiors at 89-25-31/3, Beside SBI, Sai Nagar, Morampudi, Rajamahendravaram, Andhra Pradesh or contact Chinni (8341162234) and Sudhakar (9866237360).',
    keywords:
      'Splendor Interiors contact, Rajamahendravaram furniture showroom address, Morampudi interior design studio, Chinni 8341162234, Sudhakar 9866237360',
    canonicalPath: '/contact',
  });
  const { config, showToast } = useStore();
  const businessHours =
    config?.businessHours && config.businessHours.length > 0
      ? config.businessHours
      : [
          { day: 'Monday – Saturday', hours: '9:30 AM – 7:00 PM' },
          { day: 'Sunday', hours: 'Closed' },
        ];
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    subject: '',
    message: '',
    inquiryType: 'GENERAL',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const primaryPhone = config?.primaryWhatsappNumber || DEFAULT_WHATSAPP_NUMBER;
    const lines = [
      `Hello Splendor Interiors,`,
      `Showroom Inquiry (${form.inquiryType}): ${form.subject}`,
      `Name: ${form.name}`,
      `Phone: ${form.phone}`,
      form.email ? `Email: ${form.email}` : '',
      `Message: ${form.message}`,
    ].filter(Boolean);
    window.open(buildWhatsAppUrl(primaryPhone, lines.join('\n')), '_blank', 'noopener,noreferrer');
    showToast('Opening WhatsApp with your showroom inquiry!');
    setForm({ name: '', phone: '', email: '', subject: '', message: '', inquiryType: 'GENERAL' });
    setSubmitting(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8 sm:space-y-12">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs uppercase tracking-[0.2em] text-[#94743D] font-semibold">
          Get In Touch
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1F1A17] leading-tight">
          Visit Our Rajamahendravaram Showroom
        </h1>
        <p className="text-sm text-[#6E6259]">
          Discuss custom furniture, modular kitchens, or full-home interior design with our team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        {/* Info + Map */}
        <div className="lg:col-span-5 space-y-5 sm:space-y-6">
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E3D9C8] p-5 sm:p-6 space-y-5">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#B5945B] shrink-0 mt-1" />
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-semibold">Showroom Address</h2>
                <a
                  href={SHOP_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-sm text-[#4A3528] hover:text-[#94743D] transition-colors"
                >
                  {config?.businessAddress ||
                    '89-25-31/3, Beside SBI, Sai Nagar, Morampudi, Rajamahendravaram, Andhra Pradesh, India.'}
                </a>
                <a
                  href={SHOP_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#94743D] hover:underline"
                >
                  Get Directions on Google Maps →
                </a>
              </div>
            </div>

            <div className="border-t border-[#EFE9DF] pt-4 space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E6259]">
                Direct Contact Numbers
              </h3>
              {(config?.contacts || []).map((c) => (
                <div key={c.phone} className="flex flex-wrap items-center justify-between gap-1.5 text-sm">
                  <span className="min-w-0">
                    <strong className="text-[#1F1A17]">{c.name}</strong>{' '}
                    <span className="text-xs text-[#6E6259]">({c.role})</span>
                  </span>
                  <a
                    href={`tel:${c.phone}`}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#94743D] hover:underline shrink-0"
                  >
                    <Phone className="w-3.5 h-3.5" /> {c.phone}
                  </a>
                </div>
              ))}
            </div>

            <div className="border-t border-[#EFE9DF] pt-4 space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E6259] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#B5945B]" /> Business Hours
              </h3>
              {businessHours.map((h) => (
                <div key={h.day} className="flex flex-wrap justify-between gap-1 text-sm text-[#4A3528]">
                  <span>{h.day}</span>
                  <span className="font-semibold text-[#1F1A17]">{h.hours}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={buildWhatsAppUrl(
                  config?.primaryWhatsappNumber || DEFAULT_WHATSAPP_NUMBER,
                  DEFAULT_WHATSAPP_MESSAGE
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1E6E43] text-white text-xs font-semibold"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp Chinni
              </a>
              <a
                href={SHOP_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#B5945B] text-[#1F1A17] text-xs font-semibold hover:bg-[#C9AA72] transition-colors"
              >
                <MapPin className="w-4 h-4" /> Get Directions
              </a>
              <a
                href={config?.instagramUrl || INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2C1E16] text-white text-xs font-semibold"
              >
                <Instagram className="w-4 h-4" /> @{config?.instagramHandle || INSTAGRAM_HANDLE}
              </a>
            </div>
          </div>

          <div className="rounded-3xl overflow-hidden border border-[#E3D9C8] bg-white h-64">
            <iframe
              title="Splendor Interiors Morampudi Rajamahendravaram Map"
              src={SHOP_MAPS_EMBED_URL}
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        </div>

        {/* Contact Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-[#E3D9C8] p-5 sm:p-8 space-y-5 h-fit"
        >
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1A17]">Send an Inquiry</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#4A3528] mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A3528] mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#4A3528] mb-1">
                Email (Optional)
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A3528] mb-1">
                Inquiry Type
              </label>
              <select
                value={form.inquiryType}
                onChange={(e) => setForm({ ...form, inquiryType: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
              >
                <option value="GENERAL">General / Showroom Inquiry</option>
                <option value="CUSTOM_ORDER">Custom Furniture Size / Finish</option>
                <option value="INTERIOR_DESIGN">Interior Design Consultation</option>
                <option value="PRODUCT">Product Availability &amp; Pricing</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A3528] mb-1">Subject *</label>
            <input
              type="text"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="e.g., 3BHK Modular Kitchen & Living Room Quote"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4A3528] mb-1">Message *</label>
            <textarea
              required
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Tell us about your room dimensions, preferred wood finish, or timeline..."
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[44px] rounded-full bg-[#2C1E16] text-white text-sm font-semibold hover:bg-[#B5945B] hover:text-[#1F1A17] transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Sending...' : 'Submit Inquiry'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function InteriorDesignPage() {
  useSEO({
    title: 'Interior Design Services in Rajamahendravaram | Splendor Interiors',
    description:
      'Turnkey home and commercial interior design, modular kitchens, wardrobes, false ceilings, TV units, and custom furniture in Rajamahendravaram & East Godavari, Andhra Pradesh.',
    keywords:
      'interior design services Rajamahendravaram, turnkey home interiors Andhra Pradesh, modular kitchen design, wardrobe design Rajamahendravaram, commercial interiors East Godavari, Splendor Interiors',
    canonicalPath: '/interior-design',
  });
  const { showToast, config } = useStore();
  const [form, setForm] = useState({ name: '', phone: '', city: 'Rajamahendravaram', scope: '3BHK Full Home', notes: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleBookConsultation = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const primaryPhone = config?.primaryWhatsappNumber || DEFAULT_WHATSAPP_NUMBER;
    const lines = [
      `Hello Splendor Interiors,`,
      `Interior Design Consultation: ${form.scope} (${form.city})`,
      `Name: ${form.name}`,
      `Phone: ${form.phone}`,
      `Notes: ${form.notes || `Requesting site visit and interior quote for ${form.scope} in ${form.city}.`}`,
    ];
    window.open(buildWhatsAppUrl(primaryPhone, lines.join('\n')), '_blank', 'noopener,noreferrer');
    showToast('Opening WhatsApp to book your interior consultation!');
    setForm({ name: '', phone: '', city: 'Rajamahendravaram', scope: '3BHK Full Home', notes: '' });
    setSubmitting(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12 sm:space-y-16">
      <div className="bg-[#2C1E16] text-white rounded-2xl sm:rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-6 p-6 sm:p-12 flex flex-col justify-center space-y-4 sm:space-y-5">
          <span className="text-xs uppercase tracking-[0.2em] text-[#B5945B] font-semibold">
            Turnkey Interior Studio
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold leading-tight">
            Bespoke Home &amp; Commercial Interiors
          </h1>
          <p className="text-sm sm:text-base text-[#E3D9C8] leading-relaxed">
            From 3D concepts and false ceiling lighting to marine-ply modular kitchens, wardrobes,
            TV units, and custom upholstery — our Rajamahendravaram design team handles everything
            under one roof.
          </p>
          <a
            href={buildWhatsAppUrl(
              config?.primaryWhatsappNumber || DEFAULT_WHATSAPP_NUMBER,
              DEFAULT_WHATSAPP_MESSAGE
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-fit inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-full bg-[#B5945B] text-[#1F1A17] text-xs font-semibold"
          >
            <MessageCircle className="w-4 h-4" /> Chat With Design Lead
          </a>
        </div>
        <div className="lg:col-span-6 min-h-[240px] sm:min-h-[300px]">
          <img
            src={resolveAssetUrl('/images/modular-kitchen.jpg')}
            alt="Bespoke Interior Design and Modular Kitchen in Rajamahendravaram"
            loading="eager"
            decoding="async"
            onError={onImageErrorFallback}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            step: '01 · Site Visit & 3D Concept',
            points: ['Laser measurements at your site', 'Personalized floorplan & moodboards', 'Photorealistic 3D renders'],
          },
          {
            step: '02 · Material & Budget Finalization',
            points: ['BWR/Marine plywood & German hardware', 'Curtains, lighting & loose furniture pairing', 'Clear milestone pricing'],
          },
          {
            step: '03 · Precision Execution & Handover',
            points: ['Dedicated project supervision', 'Clean carpentry & polish finishing', 'Up to 10-year modular warranty'],
          },
        ].map((phase) => (
          <div key={phase.step} className="bg-white rounded-2xl border border-[#E3D9C8] p-6 space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#1F1A17]">{phase.step}</h2>
            <ul className="space-y-2 text-sm text-[#4A3528]">
              {phase.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#B5945B] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleBookConsultation}
        className="bg-white rounded-2xl sm:rounded-3xl border border-[#E3D9C8] p-5 sm:p-8 max-w-3xl mx-auto space-y-5"
      >
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-center">
          Book a Free Showroom / Site Consultation
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Your Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
          />
          <input
            type="tel"
            required
            placeholder="Phone Number *"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
          />
          <input
            type="text"
            required
            placeholder="City / Locality"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
          />
          <select
            value={form.scope}
            onChange={(e) => setForm({ ...form, scope: e.target.value })}
            className="px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
          >
            <option>2BHK Full Home</option>
            <option>3BHK Full Home</option>
            <option>Independent Villa / Duplex</option>
            <option>Modular Kitchen &amp; Wardrobes</option>
            <option>Commercial / Office Interior</option>
          </select>
        </div>
        <textarea
          rows={3}
          placeholder="Tell us about your project timeline and requirements..."
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
        />
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 rounded-full bg-[#2C1E16] text-white text-sm font-semibold hover:bg-[#B5945B] hover:text-[#1F1A17] transition-colors"
        >
          {submitting ? 'Submitting...' : 'Request Consultation'}
        </button>
      </form>
    </div>
  );
}

export function FaqPage() {
  const faqs = [
    {
      q: 'Do you customize sofa sizes, fabrics, and wood polish finishes?',
      a: 'Yes. Most of our sofas, beds, wardrobes, and dining tables can be customized in dimensions, fabric/leatherette upholstery, and teak/walnut polish shades. Use the WhatsApp Customize button or visit our Morampudi showroom.',
    },
    {
      q: 'Which areas do you deliver and install in?',
      a: 'We offer white-glove delivery and carpentry assembly across Rajamahendravaram, Kakinada, Amalapuram, Vijayawada, Visakhapatnam, and throughout Andhra Pradesh & Telangana, plus insured freight pan-India.',
    },
    {
      q: 'How do I purchase a product or request a custom quote?',
      a: 'Browse our catalogue to view product specifications and showroom prices in INR, then click Enquire Now on any product page or contact Chinni (8341162234) or Sudhakar (9866237360) via phone or WhatsApp.',
    },
    {
      q: 'How do I book a modular kitchen or full-home interior project?',
      a: 'Visit our Interior Design Services page or call Chinni (8341162234) or Sudhakar (9866237360) to schedule a site measurement in Rajamahendravaram.',
    },
  ];

  useSEO({
    title: 'Frequently Asked Questions | Splendor Interiors Rajamahendravaram',
    description:
      'Answers about custom furniture, modular kitchens, wardrobes, delivery areas, and interior design consultations at Splendor Interiors in Rajamahendravaram.',
    keywords:
      'Splendor Interiors FAQ, furniture delivery Rajamahendravaram, modular kitchen booking Andhra Pradesh, custom sofa finishes',
    canonicalPath: '/faq',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      url: buildCanonicalUrl('/faq'),
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    },
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6 sm:space-y-8">
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1A17]">
        Frequently Asked Questions
      </h1>
      <div className="space-y-4">
        {faqs.map((item) => (
          <div key={item.q} className="bg-white rounded-2xl border border-[#E3D9C8] p-5 sm:p-6 space-y-2">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1F1A17]">{item.q}</h2>
            <p className="text-sm text-[#4A3528] leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PolicyPage({
  type,
}: {
  type: 'privacy' | 'terms' | 'shipping';
}) {
  const meta = {
    privacy: {
      title: 'Privacy Policy | Splendor Interiors',
      description:
        'Read the privacy policy for Splendor Interiors in Rajamahendravaram regarding showroom and WhatsApp enquiries.',
      path: '/privacy-policy',
      heading: 'Privacy Policy',
    },
    terms: {
      title: 'Terms & Conditions | Splendor Interiors',
      description:
        'Terms and conditions for furniture orders, modular kitchens, and custom interior fabrication at Splendor Interiors.',
      path: '/terms',
      heading: 'Terms & Conditions',
    },
    shipping: {
      title: 'Delivery & Installation Policy | Splendor Interiors',
      description:
        'Local delivery and assembly timelines across Rajamahendravaram, Andhra Pradesh, Telangana, and pan-India from Splendor Interiors.',
      path: '/shipping-returns',
      heading: 'Shipping & Returns Policy',
    },
  }[type];
  useSEO({
    title: meta.title,
    description: meta.description,
    canonicalPath: meta.path,
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E3D9C8] p-6 sm:p-10 space-y-5 text-sm text-[#4A3528] leading-relaxed">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1A17]">{meta.heading}</h1>
        {type === 'privacy' && (
          <>
            <p>
              Splendor Interiors respects your privacy. Information submitted during account
              registration or product and interior design enquiries (name, phone, email, and message)
              is used solely to respond to your request, schedule showroom visits, and arrange
              delivery.
            </p>
            <p>
              We do not process online card payments or store payment card details on this website.
            </p>
          </>
        )}
        {type === 'terms' && (
          <>
            <p>
              All prices listed on Splendor Interiors are in Indian Rupees (₹). Natural variations in
              solid wood grain and stone veining are inherent hallmarks of authentic materials.
            </p>
            <p>
              Custom-made furniture, modular kitchens, and made-to-order upholstery orders begin
              fabrication upon order confirmation and are subject to mutually agreed dimensions and
              finishes.
            </p>
          </>
        )}
        {type === 'shipping' && (
          <>
            <p>
              Local deliveries within Rajamahendravaram (533xxx PIN codes) typically arrive within
              2–4 business days for in-stock items with complimentary carpentry assembly.
            </p>
            <p>
              If an item arrives damaged in transit, please notify our showroom team within 48 hours
              of delivery with photographs so we can arrange repair or replacement promptly.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export function NotFoundPage() {
  useSEO({
    title: 'Page Not Found | Splendor Interiors',
    description: 'The page you are looking for could not be found on Splendor Interiors.',
    noIndex: true,
  });
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 sm:py-24 text-center space-y-5">
      <p className="text-xs uppercase tracking-[0.2em] text-[#94743D] font-semibold">404 Error</p>
      <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#1F1A17]">Page Not Found</h1>
      <p className="text-sm text-[#6E6259]">
        The page you are looking for may have moved or is no longer available.
      </p>
      <Link
        to="/"
        className="inline-block px-7 py-3 rounded-full bg-[#2C1E16] text-white text-sm font-semibold"
      >
        Back to Home
      </Link>
    </div>
  );
}
