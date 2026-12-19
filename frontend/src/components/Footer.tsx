import { Link } from 'react-router-dom';
import { Instagram, MapPin, Phone, ShieldCheck, ArrowUpRight, Navigation } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  SHOP_MAPS_URL,
  UPDATED_LOGO_URL,
} from '../lib/format';

export function Footer() {
  const { config, categories } = useStore();

  const contacts = config?.contacts || [
    { name: 'Chinni', phone: '8341162234', role: 'Design & Sales Lead' },
    { name: 'Sudhakar', phone: '9866237360', role: 'Furniture & Custom Orders' },
  ];
  const businessHours =
    config?.businessHours && config.businessHours.length > 0
      ? config.businessHours
      : [
          { day: 'Monday – Saturday', hours: '9:30 AM – 7:00 PM' },
          { day: 'Sunday', hours: 'Closed' },
        ];

  return (
    <footer className="bg-[#2C1E16] text-[#EFE9DF] border-t border-[#4A3528]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand & Address */}
        <div className="space-y-4">
          <Link to="/" className="inline-flex items-center gap-3 group">
            <div className="splendor-logo-frame w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white border border-[#B5945B]/60 p-0.5 flex items-center justify-center overflow-hidden shrink-0 group-hover:border-[#B5945B] transition-colors">
              <img
                src={UPDATED_LOGO_URL}
                alt="Splendor Interiors — For Beautiful Living Ideas"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h3 className="font-display text-2xl font-semibold text-white group-hover:text-[#B5945B] transition-colors">
                Splendor Interiors
              </h3>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#B5945B]">
                Furniture &amp; Design Studio
              </p>
            </div>
          </Link>

          <p className="text-sm text-[#D6CBBE] leading-relaxed">
            Handcrafted furniture, modular kitchens, wardrobes, and bespoke turnkey interior design
            crafted for refined Indian homes.
          </p>

          <div className="space-y-2">
            <a
              href={SHOP_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2.5 text-sm text-[#D6CBBE] hover:text-[#B5945B] transition-colors"
            >
              <MapPin className="w-4 h-4 text-[#B5945B] shrink-0 mt-1" />
              <span>
                {config?.businessAddress ||
                  '89-25-31/3, Beside SBI, Sai Nagar, Morampudi, Rajamahendravaram, Andhra Pradesh, India.'}
              </span>
            </a>
            <a
              href={SHOP_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B5945B] hover:text-white transition-colors pl-6"
            >
              <Navigation className="w-3.5 h-3.5" /> Get Directions
            </a>
          </div>

          <a
            href={config?.instagramUrl || INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-[#B5945B] hover:text-white transition-colors"
          >
            <Instagram className="w-4 h-4" />
            @{config?.instagramHandle || INSTAGRAM_HANDLE}
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Collections */}
        <div>
          <h4 className="font-display text-lg font-semibold text-white mb-4">Collections</h4>
          <ul className="space-y-2 text-sm text-[#D6CBBE]">
            {(categories.length > 0 ? categories.slice(0, 8) : []).map((cat) => (
              <li key={cat.id}>
                <Link
                  to={`/category/${cat.slug}`}
                  className="hover:text-[#B5945B] transition-colors"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/products" className="text-[#B5945B] hover:underline font-medium">
                View All Products →
              </Link>
            </li>
          </ul>
        </div>

        {/* Information & Policies */}
        <div>
          <h4 className="font-display text-lg font-semibold text-white mb-4">Information</h4>
          <ul className="space-y-2 text-sm text-[#D6CBBE]">
            <li>
              <Link to="/interior-design" className="hover:text-[#B5945B] transition-colors">
                Interior Design Services
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-[#B5945B] transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-[#B5945B] transition-colors">
                Contact &amp; Showroom
              </Link>
            </li>
            <li>
              <Link to="/faq" className="hover:text-[#B5945B] transition-colors">
                Frequently Asked Questions
              </Link>
            </li>
            <li>
              <Link to="/shipping-returns" className="hover:text-[#B5945B] transition-colors">
                Delivery &amp; Installation Policy
              </Link>
            </li>
            <li>
              <Link to="/privacy-policy" className="hover:text-[#B5945B] transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-[#B5945B] transition-colors">
                Terms &amp; Conditions
              </Link>
            </li>
            <li className="pt-2 border-t border-[#3D2B20]">
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-1.5 text-xs text-[#B5945B] hover:text-white"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Store Admin Portal
              </Link>
            </li>
          </ul>
        </div>

        {/* Direct Contacts & Hours */}
        <div className="space-y-4">
          <h4 className="font-display text-lg font-semibold text-white">Showroom Contacts</h4>
          <ul className="space-y-2.5 text-sm">
            {contacts.map((c) => (
              <li key={c.phone} className="flex items-center justify-between border-b border-[#3D2B20] pb-2">
                <div>
                  <p className="font-medium text-white">{c.name}</p>
                  <p className="text-xs text-[#B8ABA0]">{c.role}</p>
                </div>
                <a
                  href={`tel:${c.phone}`}
                  className="inline-flex items-center gap-1.5 text-[#B5945B] hover:text-white font-medium"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {c.phone}
                </a>
              </li>
            ))}
          </ul>

          <div className="pt-1 text-xs text-[#D6CBBE] space-y-1">
            <p className="font-semibold text-white uppercase tracking-wider text-[11px]">Showroom Hours</p>
            {businessHours.map((h) => (
              <p key={h.day}>
                {h.day}: <span className="text-[#B5945B]">{h.hours}</span>
              </p>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-[#3D2B20] py-5 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#B8ABA0]">
          <p>© {new Date().getFullYear()} Splendor Interiors, Rajamahendravaram. All rights reserved.</p>
          <p>Prices in Indian Rupee (₹) · Enquire via Showroom, Phone, or WhatsApp</p>
        </div>
      </div>
    </footer>
  );
}
