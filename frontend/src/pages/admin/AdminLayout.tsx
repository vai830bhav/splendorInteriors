import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import {
  Boxes,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Moon,
  Package,
  Settings,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { UPDATED_LOGO_URL } from '../../lib/format';

export function AdminLayout() {
  const { user, authLoading, logoutUser, theme, toggleTheme } = useStore();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F5F2EC] flex items-center justify-center text-sm text-[#6E6259]">
        Verifying admin session...
      </div>
    );
  }

  if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  const navItems = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/inquiries', label: 'Enquiries', icon: MessageSquare },
    { to: '/admin/products', label: 'Products & Categories', icon: Package },
    { to: '/admin/inventory', label: 'Inventory & Stock', icon: Boxes },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/banners', label: 'Banners & Featured', icon: ImageIcon },
    { to: '/admin/settings', label: 'Store Settings', icon: Settings },
  ];

  const currentNav = navItems.find((n) => location.pathname.startsWith(n.to));

  return (
    <div className="min-h-screen bg-[#F5F2EC] flex flex-col lg:flex-row">
      {/* Admin Sidebar */}
      <aside className="w-full lg:w-64 bg-[#1F1A17] text-[#FAF7F2] flex flex-col justify-between shrink-0 border-r border-[#352A22]">
        <div>
          <div className="p-6 border-b border-[#352A22]">
            <Link to="/admin/dashboard" className="flex items-center gap-2.5 group">
              <div className="splendor-logo-frame w-10 h-10 rounded-lg bg-white border border-[#B5945B]/50 p-0.5 flex items-center justify-center overflow-hidden shrink-0">
                <img
                  src={UPDATED_LOGO_URL}
                  alt="Splendor Interiors"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <p className="font-display text-xl font-semibold text-white leading-none group-hover:text-[#B5945B] transition-colors">
                  Splendor Admin
                </p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#B5945B] mt-1">
                  Catalogue &amp; Enquiries
                </p>
              </div>
            </Link>
          </div>

          <nav className="p-3.5 flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const active = location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#B5945B] text-[#1F1A17]'
                      : 'text-[#D6CBBE] hover:bg-[#2F251E] hover:text-white'
                  }`}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#352A22] flex lg:flex-col gap-2">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-[#E3D9C8] hover:bg-[#2F251E]"
          >
            <span>Open Customer Catalogue</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#B5945B]" />
          </Link>
          <button
            type="button"
            onClick={() => void logoutUser()}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs text-red-300 hover:bg-[#2F251E] text-left"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Admin Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-[#E3D9C8] px-6 py-3.5 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6E6259]">
            {currentNav?.label || 'Admin Workspace'}
          </p>
          <div className="flex items-center gap-2 text-xs text-[#2C1E16]">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[#D8CDBE] bg-[#FAF7F2] hover:bg-[#EFE9DF] text-[#2C1E16] font-medium mr-1"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 text-[#B5945B]" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[#4A3528]" />
              )}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
            <ShieldCheck className="w-4 h-4 text-[#B5945B]" />
            <span className="font-semibold">{user.name}</span>
            <span className="px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E3D9C8] text-[10px] font-semibold">
              {user.role}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
