import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Instagram,
  MapPin,
  MessageCircle,
  Palette,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { api, getApiErrorMessage } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useSEO } from '../hooks/useSEO';
import {
  buildWhatsAppUrl,
  DEFAULT_WHATSAPP_MESSAGE,
  DEFAULT_WHATSAPP_NUMBER,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  onImageErrorFallback,
  SHOP_MAPS_URL,
} from '../lib/format';
import type { HomepageBanner, Product } from '../types';
import { ProductCard } from '../components/ProductCard';

export function HomePage() {
  useSEO({
    title: 'Splendor Interiors | Luxury Furniture & Interior Design — Rajamahendravaram',
    description:
      'Transform your house into your dream home with Splendor Interiors in Rajamahendravaram. Shop sofas, teak beds, wardrobes, dining sets, modular kitchens, and interior design services.',
  });

  const { config, categories, refreshConfig, showToast } = useStore();
  const [featured, setFeatured] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [banners, setBanners] = useState<HomepageBanner[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [submittingNewsletter, setSubmittingNewsletter] = useState(false);

  const loadHomeData = async () => {
    setCatalogLoading(true);
    setCatalogError('');
    try {
      await refreshConfig();
      const [featRes, bestRes, newRes, banRes] = await Promise.all([
        api.get('/products?featured=true&limit=4'),
        api.get('/products?bestSeller=true&limit=4'),
        api.get('/products?newArrival=true&limit=4'),
        api.get('/banners'),
      ]);
      setFeatured(featRes.data.products || []);
      setBestSellers(bestRes.data.products || []);
      setNewArrivals(newRes.data.products || []);
      setBanners(banRes.data.banners || []);
    } catch (err) {
      setCatalogError(
        getApiErrorMessage(err, 'Unable to load catalog right now. Please check backend connectivity.')
      );
    } finally {
      setCatalogLoading(false);
    }
  };

  useEffect(() => {
    void loadHomeData();
  }, []);

  const heroBanner = banners.find((b) => b.placement === 'HERO');
  const promoPrimary = banners.find((b) => b.placement === 'PROMO_PRIMARY');
  const promoSecondary = banners.find((b) => b.placement === 'PROMO_SECONDARY');
  const inspirationBanners = banners.filter((b) => b.placement === 'INSPIRATION');

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingNewsletter(true);
    try {
      const res = await api.post('/newsletter', { email: newsletterEmail.trim() });
      showToast(res.data.message || 'Subscribed successfully!');
      setNewsletterEmail('');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not subscribe'), 'error');
    } finally {
      setSubmittingNewsletter(false);
    }
  };

  return (
    <div>
      {/* 1. Hero Banner */}
      <section className="relative overflow-hidden bg-[#2C1E16] text-white">
        <div className="absolute inset-0">
          <img
            src={heroBanner?.imageUrl || '/images/hero-living.jpg'}
            alt="Splendor Interiors Luxury Living Room"
            onError={onImageErrorFallback}
            className="w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1F1A17]/90 via-[#1F1A17]/65 to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <div className="max-w-2xl space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-[#B5945B]/40 text-[#E8D7B7] text-xs uppercase tracking-[0.2em]">
              <Sparkles className="w-3.5 h-3.5 text-[#B5945B]" />
              Rajamahendravaram Design Atelier
            </span>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-tight text-white">
              {config?.heroHeadline || 'Transform Your House Into Your Dream Home'}
            </h1>

            <p className="text-base sm:text-lg text-[#EAE2D6] leading-relaxed max-w-xl">
              {config?.heroSubtitle ||
                'Discover elegant furniture and beautiful interiors crafted for your lifestyle.'}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={heroBanner?.ctaLink === '/shop' ? '/products' : heroBanner?.ctaLink || '/products'}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#B5945B] text-[#1F1A17] font-semibold text-sm hover:bg-[#C9AA72] transition-colors shadow-lg"
              >
                {heroBanner?.ctaText === 'Shop Now' ? 'Explore Collection' : heroBanner?.ctaText || 'Explore Collection'}{' '}
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/interior-design"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-white/40 text-white font-medium text-sm hover:bg-white/10 transition-colors"
              >
                Book Design Consultation
              </Link>

              <a
                href={buildWhatsAppUrl(
                  config?.primaryWhatsappNumber || DEFAULT_WHATSAPP_NUMBER,
                  DEFAULT_WHATSAPP_MESSAGE
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1E6E43] text-white font-semibold text-sm hover:bg-[#165533] transition-colors shadow-lg"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp Enquiry
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Explore Collections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        {catalogError && (
          <div className="mb-8 p-4 rounded-2xl bg-[#FDF4F3] border border-[#E8C0BC] text-sm text-[#8E2B22] flex flex-wrap items-center justify-between gap-3">
            <span>{catalogError}</span>
            <button
              type="button"
              onClick={() => void loadHomeData()}
              className="px-4 py-1.5 rounded-full bg-[#2C1E16] text-white text-xs font-semibold"
            >
              Retry
            </button>
          </div>
        )}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#94743D] font-semibold">
              Curated Living
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1A17] mt-1">
              Explore Collections
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2C1E16] hover:text-[#94743D]"
          >
            Browse Complete Catalogue <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="group relative rounded-2xl overflow-hidden bg-[#EFE9DF] aspect-[4/3] border border-[#E3D9C8] shadow-xs hover:shadow-xl transition-all"
            >
              <img
                src={cat.imageUrl}
                alt={cat.name}
                loading="lazy"
                onError={onImageErrorFallback}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1F1A17]/85 via-[#1F1A17]/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="font-display text-lg sm:text-xl font-semibold text-white leading-tight">
                  {cat.name}
                </h3>
                <p className="text-xs text-[#E8D7B7] mt-0.5">
                  {cat._count?.products ?? 0} Designs →
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured Products */}
      {catalogLoading ? (
        <section className="bg-white border-y border-[#E8DFD1] py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-72 rounded-2xl bg-[#FAF7F2] border border-[#E8DFD1] animate-pulse"
              />
            ))}
          </div>
        </section>
      ) : (
        featured.length > 0 && (
          <section className="bg-white border-y border-[#E8DFD1] py-16 sm:py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#94743D] font-semibold">
                    Signature Selection
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1A17] mt-1">
                    Featured Products
                  </h2>
                </div>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2C1E16] hover:text-[#94743D]"
                >
                  View All <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {featured.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        )
      )}

      {/* 4. Promotional Banners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="relative rounded-3xl overflow-hidden bg-[#2C1E16] min-h-[320px] flex items-end p-8">
            <img
              src={promoPrimary?.imageUrl || '/images/modular-kitchen.jpg'}
              alt={promoPrimary?.title || 'Modular Kitchens'}
              loading="lazy"
              onError={onImageErrorFallback}
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1F1A17]/90 via-[#1F1A17]/40 to-transparent" />
            <div className="relative space-y-3 text-white max-w-md">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#B5945B] font-semibold">
                Custom Interior Execution
              </span>
              <h3 className="font-display text-3xl font-semibold">
                {promoPrimary?.title || 'Bespoke Modular Kitchens & Wardrobes'}
              </h3>
              <p className="text-sm text-[#E3D9C8]">
                {promoPrimary?.subtitle ||
                  'Custom 3D planning, marine-grade plywood, and installation across Rajamahendravaram.'}
              </p>
              <Link
                to={promoPrimary?.ctaLink || '/interior-design'}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#B5945B] text-[#1F1A17] text-xs font-semibold hover:bg-white transition-colors"
              >
                {promoPrimary?.ctaText || 'Book Consultation'} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="relative rounded-3xl overflow-hidden bg-[#2C1E16] min-h-[320px] flex items-end p-8">
            <img
              src={promoSecondary?.imageUrl || '/images/dining-teak.jpg'}
              alt={promoSecondary?.title || 'Dining Collection'}
              loading="lazy"
              onError={onImageErrorFallback}
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1F1A17]/90 via-[#1F1A17]/40 to-transparent" />
            <div className="relative space-y-3 text-white max-w-md">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#B5945B] font-semibold">
                Solid Teak Craftsmanship
              </span>
              <h3 className="font-display text-3xl font-semibold">
                {promoSecondary?.title || 'Handcrafted Solid Teak Dining & Bedroom Suites'}
              </h3>
              <p className="text-sm text-[#E3D9C8]">
                {promoSecondary?.subtitle ||
                  'Visit our Morampudi showroom or request custom finishes on WhatsApp.'}
              </p>
              <Link
                to={promoSecondary?.ctaLink || '/category/wardrobes'}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#1F1A17] text-xs font-semibold hover:bg-[#B5945B] transition-colors"
              >
                {promoSecondary?.ctaText || 'Explore Wardrobes'} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#94743D] font-semibold">
                Most Loved
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1A17] mt-1">
                Best Sellers
              </h2>
            </div>
            <Link
              to="/products?sort=popular"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2C1E16] hover:text-[#94743D]"
            >
              View Popular <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* 6. New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="bg-[#EFE9DF]/60 border-y border-[#E3D9C8] py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#94743D] font-semibold">
                  Just Introduced
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1A17] mt-1">
                  New Arrivals
                </h2>
              </div>
              <Link
                to="/products?sort=newest"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2C1E16] hover:text-[#94743D]"
              >
                Explore Latest <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Interior Inspiration */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.2em] text-[#94743D] font-semibold">
            Styled Spaces
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1A17] mt-1">
            Interior Inspiration
          </h2>
          <p className="text-sm text-[#6E6259] mt-2">
            Room-by-room concepts crafted by our Rajamahendravaram design studio for harmonious living.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(inspirationBanners.length > 0
            ? inspirationBanners
            : [
                {
                  id: 1,
                  title: 'Architectural TV Units & Living Showcases',
                  subtitle: 'Fluted console styling, ambient cove lighting, and concealed wiring.',
                  ctaText: 'View TV Units',
                  ctaLink: '/category/tv-units',
                  imageUrl: '/images/hero-living.jpg',
                },
                {
                  id: 2,
                  title: 'Serene Wardrobes & Dressing Units',
                  subtitle: 'Tailored sliding wardrobes paired with backlit vanity mirrors.',
                  ctaText: 'View Wardrobes',
                  ctaLink: '/category/wardrobes',
                  imageUrl:
                    'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1000&q=80',
                },
                {
                  id: 3,
                  title: 'Bespoke Modular Kitchens',
                  subtitle: 'Warm wood cabinetry balanced with durable stone worktops.',
                  ctaText: 'Explore Modular Kitchens',
                  ctaLink: '/category/modular-kitchens',
                  imageUrl: '/images/modular-kitchen.jpg',
                },
              ]
          ).map((item) => (
            <Link
              key={item.id}
              to={item.ctaLink || '/interior-design'}
              className="group bg-white rounded-2xl overflow-hidden border border-[#E3D9C8] hover:shadow-xl transition-all"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#EFE9DF]">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  onError={onImageErrorFallback}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6 space-y-2">
                <h3 className="font-display text-2xl font-semibold text-[#1F1A17] group-hover:text-[#94743D] transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-[#6E6259]">{item.subtitle}</p>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2C1E16] pt-1">
                  {item.ctaText || 'Explore Look'} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. Why Choose Splendor Interiors */}
      <section className="bg-[#2C1E16] text-[#FAF7F2] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B5945B] font-semibold">
              The Splendor Promise
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white mt-1">
              Why Choose Splendor Interiors
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Award,
                title: 'Seasoned Timber & Craft',
                desc: 'Kiln-dried teak, BWR marine plywood, and durable upholstery built for coastal Andhra climates.',
              },
              {
                icon: Palette,
                title: 'Custom Sizes & Finishes',
                desc: 'Personalize upholstery fabrics, wood polish shades, and modular dimensions for your exact room.',
              },
              {
                icon: Truck,
                title: 'White-Glove Delivery',
                desc: 'Dedicated delivery and expert carpentry assembly across Rajamahendravaram & East Godavari.',
              },
              {
                icon: ShieldCheck,
                title: 'Transparent Pricing',
                desc: 'Direct showroom guidance from Chinni & Sudhakar with up to 10-year modular warranty.',
              },
            ].map((pillar) => (
              <div
                key={pillar.title}
                className="p-6 rounded-2xl bg-[#3D2B20]/70 border border-[#594132] space-y-3"
              >
                <div className="w-11 h-11 rounded-xl bg-[#B5945B]/15 border border-[#B5945B]/40 flex items-center justify-center text-[#B5945B]">
                  <pillar.icon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-semibold text-white">{pillar.title}</h3>
                <p className="text-sm text-[#D6CBBE] leading-relaxed">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Client Testimonials (Admin-Configurable Showcase) */}
      {config?.testimonials && config.testimonials.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs uppercase tracking-[0.2em] text-[#94743D] font-semibold">
              Homeowner Stories
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1A17] mt-1">
              Trusted Across Rajamahendravaram
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {config.testimonials.map((t, i) => (
              <div
                key={i}
                className="bg-white p-7 rounded-2xl border border-[#E3D9C8] shadow-xs flex flex-col justify-between gap-5"
              >
                <p className="text-sm text-[#4A3528] leading-relaxed italic">“{t.quote}”</p>
                <div className="pt-4 border-t border-[#EFE9DF]">
                  <p className="font-display text-lg font-semibold text-[#1F1A17]">{t.name}</p>
                  <p className="text-xs text-[#6E6259]">{t.location}</p>
                  <p className="text-[11px] text-[#94743D] mt-0.5 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> {t.project}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 10. Instagram Showcase */}
      <section className="bg-white border-y border-[#E8DFD1] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#94743D] font-semibold">
                Follow Our Studio
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#1F1A17] mt-1">
                <a
                  href={config?.instagramUrl || INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#94743D] transition-colors inline-flex items-center gap-2"
                >
                  @{config?.instagramHandle || INSTAGRAM_HANDLE}
                </a>{' '}
                on Instagram
              </h2>
            </div>
            <a
              href={config?.instagramUrl || INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2C1E16] text-white text-xs font-semibold hover:bg-[#B5945B] hover:text-[#1F1A17] transition-colors"
            >
              <Instagram className="w-4 h-4" /> Follow on Instagram
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              '/images/hero-living.jpg',
              '/images/dining-teak.jpg',
              '/images/modular-kitchen.jpg',
              'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80',
            ].map((img, idx) => (
              <a
                key={idx}
                href={config?.instagramUrl || INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square rounded-2xl overflow-hidden bg-[#EFE9DF]"
              >
                <img
                  src={img}
                  alt="Splendor Interiors Instagram Project"
                  loading="lazy"
                  onError={onImageErrorFallback}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-center justify-center">
                  <Instagram className="w-7 h-7 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Contact & Showroom Location + Newsletter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E3D9C8] p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.2em] text-[#94743D] font-semibold">
                Visit Our Showroom
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#1F1A17]">
                Experience Materials &amp; Finishes In Person
              </h2>
              <a
                href={SHOP_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-[#4A3528] hover:text-[#94743D] flex items-start gap-2 pt-1 transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#B5945B] shrink-0 mt-0.5" />
                <span>
                  {config?.businessAddress ||
                    '89-25-31/3, Beside SBI, Sai Nagar, Morampudi, Rajamahendravaram, Andhra Pradesh, India.'}
                </span>
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(config?.contacts || []).map((c) => (
                <a
                  key={c.phone}
                  href={`tel:${c.phone}`}
                  className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E3D9C8] hover:border-[#B5945B] transition-colors"
                >
                  <p className="font-semibold text-sm text-[#1F1A17]">{c.name}</p>
                  <p className="text-[11px] text-[#6E6259]">{c.role}</p>
                  <p className="text-sm font-bold text-[#94743D] mt-1 inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" /> {c.phone}
                  </p>
                </a>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={SHOP_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-[#2C1E16] text-white text-xs font-semibold hover:bg-[#4A3528] transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#B5945B]" /> Get Directions
              </a>
              <Link
                to="/contact"
                className="px-6 py-3 rounded-full border border-[#D8CDBE] text-[#2C1E16] text-xs font-semibold hover:bg-[#FAF7F2] transition-colors"
              >
                Send Inquiry
              </Link>
              <a
                href={buildWhatsAppUrl(
                  config?.primaryWhatsappNumber || DEFAULT_WHATSAPP_NUMBER,
                  DEFAULT_WHATSAPP_MESSAGE
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-[#1E6E43] text-white text-xs font-semibold hover:bg-[#165533] transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp Chinni
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#EFE9DF] rounded-3xl border border-[#D8CDBE] p-8 flex flex-col justify-center space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#94743D] font-semibold">
              Design Journal &amp; Offers
            </p>
            <h3 className="font-display text-3xl font-semibold text-[#1F1A17]">
              Subscribe to Our Newsletter
            </h3>
            <p className="text-sm text-[#4A3528]">
              Receive seasonal furniture launches, Rajamahendravaram interior project showcases, and
              exclusive showroom invitations.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="space-y-3 pt-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full px-4 py-3 rounded-full bg-white border border-[#D8CDBE] text-sm focus:outline-none focus:border-[#B5945B]"
              />
              <button
                type="submit"
                disabled={submittingNewsletter}
                className="w-full py-3 rounded-full bg-[#2C1E16] text-white text-sm font-semibold hover:bg-[#B5945B] hover:text-[#1F1A17] transition-colors disabled:opacity-60"
              >
                {submittingNewsletter ? 'Subscribing...' : 'Subscribe Now'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
