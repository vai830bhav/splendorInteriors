import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { QuickViewModal } from './QuickViewModal';
import { WhatsAppFloatButton } from './WhatsAppFloatButton';

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1F1A17]">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <QuickViewModal />
      <WhatsAppFloatButton />
    </div>
  );
}
