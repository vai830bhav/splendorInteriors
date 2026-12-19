import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { StoreProvider } from './context/StoreContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import {
  AboutPage,
  ContactPage,
  FaqPage,
  InteriorDesignPage,
  NotFoundPage,
  PolicyPage,
} from './pages/InfoPages';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <StoreProvider>
          <Routes>
            {/* Static Catalogue & Enquiry Website */}
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ShopPage mode="all" />} />
              <Route path="/categories" element={<ShopPage mode="all" />} />
              <Route path="/shop" element={<ShopPage mode="all" />} />
              <Route path="/category/:slug" element={<ShopPage mode="category" />} />
              <Route path="/search" element={<ShopPage mode="search" />} />
              <Route path="/product/:slug" element={<ProductDetailsPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/interior-design" element={<InteriorDesignPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/privacy-policy" element={<PolicyPage type="privacy" />} />
              <Route path="/terms" element={<PolicyPage type="terms" />} />
              <Route path="/shipping-returns" element={<PolicyPage type="shipping" />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </StoreProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
