import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Header } from './Header';
import { Footer } from './Footer';
import { QuickViewModal } from './QuickViewModal';
import { WhatsAppFloatButton } from './WhatsAppFloatButton';
import { LUXURY_EASE } from './MotionPrimitives';

export function Layout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1F1A17]">
      <Header />
      <main className="flex-1 min-w-0">
        <motion.div
          key={pathname}
          initial={{ opacity: 0.92, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: LUXURY_EASE }}
        >
          <Outlet />
        </motion.div>
      </main>
      <Footer />
      <QuickViewModal />
      <WhatsAppFloatButton />
    </div>
  );
}
