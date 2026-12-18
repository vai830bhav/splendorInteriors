import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { WishlistPage } from './pages/WishlistPage';
import { AccountPage, LoginPage, RegisterPage } from './pages/AuthPages';
import {
  AboutPage,
  ContactPage,
  FaqPage,
  InteriorDesignPage,
  NotFoundPage,
  PolicyPage,
} from './pages/InfoPages';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminInventoryPage } from './pages/admin/AdminInventoryPage';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage';
import { AdminBannersFeaturedPage } from './pages/admin/AdminBannersFeaturedPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <Routes>
          {/* Customer Catalogue & Enquiry Interface */}
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ShopPage mode="all" />} />
            <Route path="/categories" element={<ShopPage mode="all" />} />
            <Route path="/shop" element={<ShopPage mode="all" />} />
            <Route path="/category/:slug" element={<ShopPage mode="category" />} />
            <Route path="/search" element={<ShopPage mode="search" />} />
            <Route path="/product/:slug" element={<ProductDetailsPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/interior-design" element={<InteriorDesignPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/privacy-policy" element={<PolicyPage type="privacy" />} />
            <Route path="/terms" element={<PolicyPage type="terms" />} />
            <Route path="/shipping-returns" element={<PolicyPage type="shipping" />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Separate Admin Management Interface */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="inquiries" element={<AdminCustomersPage initialTab="inquiries" />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="inventory" element={<AdminInventoryPage />} />
            <Route path="customers" element={<AdminCustomersPage initialTab="customers" />} />
            <Route path="banners" element={<AdminBannersFeaturedPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Routes>
      </StoreProvider>
    </BrowserRouter>
  );
}

export default App;
