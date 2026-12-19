import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LUXURY_EASE } from './MotionPrimitives';
import {
  Menu,
  Moon,
  Search,
  Sun,
  User,
  X,
  ChevronDown,
  Phone,
  MapPin,
  MessageCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildWhatsAppUrl,
  DEFAULT_WHATSAPP_MESSAGE,
  DEFAULT_WHATSAPP_NUMBER,
  SHOP_MAPS_URL,
  UPDATED_LOGO_URL,
} from '../lib/format';

export function Header() {
  const { config, categories, user, logoutUser, theme, toggleTheme } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      navigate('/products');
    } else {
      navigate(`/search?q=${encodeURIComponent(q)}`);
    }
    setMobileMenuOpen(false);
  };

  const primaryPhone = config?.primaryWhatsappNumber || DEFAULT_WHATSAPP_NUMBER;
  const primaryName = config?.primaryWhatsappName || 'Chinni';

  return (
    <header className="sticky top-0 z-50 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E3D9C8]">
      {/* Top Announcement & Contact Bar */}
      <div className="bg-[#2C1E16] text-[#FAF7F2] text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p className="tracking-wide text-center sm:text-left flex-1">
            {config?.announcementText || 'Complimentary Interior Consultation in Rajamahendravaram'}
          </p>
          <div className="hidden md:flex items-center gap-4 text-[#E3D9C8]">
            <a
              href={SHOP_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#B5945B] transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-[#B5945B]" />
              Morampudi, Rajamahendravaram
            </a>
            <a
              href={`tel:${primaryPhone}`}
              className="inline-flex items-center gap-1 hover:text-[#B5945B] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#B5945B]" />
              {primaryName}: {primaryPhone}
            </a>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Mobile Menu Button + Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg text-[#2C1E16] hover:bg-[#EFE9DF]"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
            <div className="splendor-logo-frame w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-xl bg-white border border-[#E3D9C8] shadow-xs p-0.5 flex items-center justify-center overflow-hidden group-hover:border-[#B5945B] transition-colors shrink-0">
              <img
                src={UPDATED_LOGO_URL}
                alt="Splendor Interiors — For Beautiful Living Ideas"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="font-display text-base sm:text-xl lg:text-2xl font-semibold tracking-tight text-[#2C1E16] block leading-none whitespace-nowrap">
                Splendor Interiors
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-[#6E6259] block mt-0.5 whitespace-nowrap">
                Rajamahendravaram
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Search Bar */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md relative">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search sofas, teak beds, wardrobes, dining..."
            aria-label="Search furniture and interiors"
            className="w-full bg-white border border-[#D8CDBE] rounded-full pl-4 pr-11 py-2.5 text-sm text-[#1F1A17] placeholder-[#8E8278] focus:outline-none focus:border-[#B5945B] transition-colors"
          />
          <button
            type="submit"
            aria-label="Search"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#2C1E16] text-[#FAF7F2] flex items-center justify-center hover:bg-[#B5945B] transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        {/* Action Links (No Cart) */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {user ? (
            <div className="relative group">
              <Link
                to={user.role === 'ADMIN' || user.role === 'SUPER_ADMIN' ? '/admin/dashboard' : '/account'}
                className="flex items-center gap-1.5 px-2.5 py-2 rounded-full hover:bg-[#EFE9DF] text-sm font-medium text-[#2C1E16]"
              >
                <User className="w-5 h-5" />
                <span className="hidden xl:inline max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
              </Link>
              <div className="hidden group-hover:block absolute right-0 top-full pt-1 w-48 z-50">
                <div className="bg-white rounded-xl shadow-xl border border-[#E3D9C8] py-2 text-sm">
                  <Link to="/account" className="block px-4 py-2 hover:bg-[#FAF7F2] text-[#2C1E16]">
                    My Account
                  </Link>
                  {(user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && (
                    <Link
                      to="/admin/dashboard"
                      className="block px-4 py-2 hover:bg-[#FAF7F2] text-[#94743D] font-semibold"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => void logoutUser()}
                    className="w-full text-left px-4 py-2 hover:bg-[#FAF7F2] text-red-700 border-t border-[#EFE9DF] mt-1 pt-2"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-full hover:bg-[#EFE9DF] text-sm font-medium text-[#2C1E16]"
              aria-label="Account"
            >
              <User className="w-5 h-5" />
              <span className="hidden xl:inline">Sign In</span>
            </Link>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-full border border-[#D8CDBE] bg-white hover:bg-[#EFE9DF] text-[#2C1E16] text-xs font-medium transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#B5945B]" />
            ) : (
              <Moon className="w-4 h-4 text-[#4A3528]" />
            )}
            <span className="hidden xl:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          <a
            href={buildWhatsAppUrl(primaryPhone, DEFAULT_WHATSAPP_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#1E6E43] text-white hover:bg-[#165533] transition-colors text-xs font-semibold"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Enquire</span>
          </a>
        </div>
      </div>

      {/* Clean Desktop Navigation Links */}
      <nav className="hidden lg:block border-t border-[#EFE9DF] bg-white/75">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-11 text-sm">
          <div className="flex items-center gap-8">
            <Link
              to="/"
              className={`font-medium transition-colors ${
                pathname === '/' ? 'text-[#94743D]' : 'text-[#2C1E16] hover:text-[#94743D]'
              }`}
            >
              Home
            </Link>
            <Link
              to="/products"
              className={`font-medium transition-colors ${
                pathname === '/products' || pathname === '/categories'
                  ? 'text-[#94743D]'
                  : 'text-[#2C1E16] hover:text-[#94743D]'
              }`}
            >
              Products
            </Link>

            {/* Categories Megamenu */}
            <div
              className="relative"
              onMouseEnter={() => setCatDropdownOpen(true)}
              onMouseLeave={() => setCatDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCatDropdownOpen((v) => !v)}
                className={`inline-flex items-center gap-1 font-medium py-2 transition-colors ${
                  pathname.startsWith('/category/')
                    ? 'text-[#94743D]'
                    : 'text-[#2C1E16] hover:text-[#94743D]'
                }`}
              >
                Categories{' '}
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    catDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <AnimatePresence>
                {catDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.2, ease: LUXURY_EASE }}
                    className="absolute left-0 top-full w-[600px] bg-white border border-[#E3D9C8] rounded-2xl shadow-2xl p-5 grid grid-cols-2 gap-2.5 z-50"
                  >
                    {categories.map((cat, idx) => (
                      <Link
                        key={cat.id}
                        to={`/category/${cat.slug}`}
                        onClick={() => setCatDropdownOpen(false)}
                        className="group flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#FAF7F2] border border-transparent hover:border-[#E3D9C8] transition-all"
                      >
                        <img
                          src={cat.imageUrl}
                          alt={cat.name}
                          className="w-11 h-11 rounded-lg object-cover bg-[#EFE9DF] group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-[#2C1E16] text-xs group-hover:text-[#94743D] transition-colors truncate">
                            <span className="text-[10px] text-[#94743D] font-semibold mr-1.5">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            {cat.name}
                          </p>
                          <p className="text-[11px] text-[#6E6259]">
                            {cat._count?.products ?? 0} designs
                          </p>
                        </div>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              to="/interior-design"
              className={`font-medium transition-colors ${
                pathname === '/interior-design'
                  ? 'text-[#94743D]'
                  : 'text-[#94743D] hover:text-[#2C1E16]'
              }`}
            >
              Interior Design
            </Link>
            <Link
              to="/about"
              className={`font-medium transition-colors ${
                pathname === '/about' ? 'text-[#94743D]' : 'text-[#2C1E16] hover:text-[#94743D]'
              }`}
            >
              About Us
            </Link>
            <Link
              to="/contact"
              className={`font-medium transition-colors ${
                pathname === '/contact' ? 'text-[#94743D]' : 'text-[#2C1E16] hover:text-[#94743D]'
              }`}
            >
              Contact Us
            </Link>
          </div>

          <a
            href={`tel:${primaryPhone}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A3528] hover:text-[#94743D]"
          >
            <Phone className="w-3.5 h-3.5 text-[#B5945B]" />
            Showroom Desk: {primaryPhone}
          </a>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: LUXURY_EASE }}
            className="lg:hidden bg-white border-t border-[#E3D9C8] overflow-hidden"
          >
            <div className="px-4 py-4 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-2 border-b border-[#EFE9DF]">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5"
            >
              <div className="splendor-logo-frame w-11 h-11 rounded-lg bg-white border border-[#E3D9C8] p-0.5 flex items-center justify-center overflow-hidden shrink-0">
                <img
                  src={UPDATED_LOGO_URL}
                  alt="Splendor Interiors"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-display text-lg font-semibold text-[#2C1E16]">
                Splendor Interiors
              </span>
            </Link>
            <a
              href={`tel:${primaryPhone}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#94743D]"
            >
              <Phone className="w-3.5 h-3.5" /> {primaryPhone}
            </a>
          </div>

          <form onSubmit={handleSearch} className="relative">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search furniture..."
              className="w-full bg-[#FAF7F2] border border-[#D8CDBE] rounded-full pl-4 pr-10 py-2.5 text-sm"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#2C1E16]"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          <div className="grid grid-cols-2 gap-2 text-sm">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg bg-[#FAF7F2] font-medium"
            >
              Home
            </Link>
            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg bg-[#FAF7F2] font-medium"
            >
              Products
            </Link>
            <Link
              to="/interior-design"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg bg-[#FAF7F2] font-medium text-[#94743D]"
            >
              Interior Design
            </Link>
            <Link
              to="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg bg-[#FAF7F2]"
            >
              About Us
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg bg-[#FAF7F2] font-medium"
            >
              Contact Us
            </Link>
            <Link
              to={user ? (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN' ? '/admin/dashboard' : '/account') : '/login'}
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg bg-[#EFE9DF] font-semibold text-[#2C1E16]"
            >
              {user ? 'My Account' : 'Sign In / Google'}
            </Link>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6E6259] mb-2">
              Categories
            </p>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  to={`/category/${c.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-2.5 py-2 rounded-lg hover:bg-[#FAF7F2] text-[#2C1E16] border border-[#EFE9DF]"
                >
                  {c.name}
                </Link>
              ))}
            </div>
            </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
