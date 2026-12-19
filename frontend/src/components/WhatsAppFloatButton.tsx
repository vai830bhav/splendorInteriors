import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, X, ExternalLink } from 'lucide-react';
import { LUXURY_EASE } from './MotionPrimitives';
import { useStore } from '../context/StoreContext';
import {
  buildWhatsAppUrl,
  DEFAULT_WHATSAPP_MESSAGE,
  DEFAULT_WHATSAPP_NUMBER,
} from '../lib/format';

export function WhatsAppFloatButton() {
  const { config } = useStore();
  const [open, setOpen] = useState(false);

  const primaryPhone = config?.primaryWhatsappNumber || DEFAULT_WHATSAPP_NUMBER;
  const primaryName = config?.primaryWhatsappName || 'Chinni';
  const contacts = config?.contacts || [
    { name: 'Chinni', phone: '8341162234', role: 'Design & Sales Lead' },
    { name: 'Sudhakar', phone: '9866237360', role: 'Furniture & Custom Orders' },
  ];

  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 sm:bottom-5 sm:right-5 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.22, ease: LUXURY_EASE }}
            className="w-[calc(100vw-2rem)] max-w-80 bg-white rounded-2xl shadow-2xl border border-[#E3D9C8] overflow-hidden"
          >
          <div className="bg-[#2C1E16] text-white px-4 py-3.5 flex items-center justify-between">
            <div>
              <p className="font-display text-lg font-semibold">Chat on WhatsApp</p>
              <p className="text-[11px] text-[#E3D9C8]">
                Primary Desk: {primaryName} ({primaryPhone})
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp menu"
              className="p-1 rounded-full hover:bg-[#3D2B20]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-2.5 text-sm">
            <a
              href={buildWhatsAppUrl(primaryPhone, DEFAULT_WHATSAPP_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] hover:bg-[#EFE9DF] border border-[#E3D9C8] text-[#2C1E16] font-medium"
            >
              <span>Ask About Interior Designs &amp; Products</span>
              <ExternalLink className="w-4 h-4 text-[#1E6E43]" />
            </a>

            <a
              href={buildWhatsAppUrl(
                primaryPhone,
                'Hello Splendor Interiors! I would like to request custom furniture sizing/finish or an interior design consultation.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] hover:bg-[#EFE9DF] border border-[#E3D9C8] text-[#2C1E16] font-medium"
            >
              <span>Request Customization / Home Visit</span>
              <ExternalLink className="w-4 h-4 text-[#1E6E43]" />
            </a>

            <div className="pt-2 border-t border-[#EFE9DF]">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6259] mb-2">
                Direct Team Numbers
              </p>
              <div className="space-y-1.5">
                {contacts.map((c) => (
                  <a
                    key={c.phone}
                    href={buildWhatsAppUrl(
                      c.phone,
                      `Hello ${c.name} (Splendor Interiors), I have an enquiry regarding furniture & interiors.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-wrap items-center justify-between gap-1 text-xs py-2 px-2 min-h-[40px] rounded-lg hover:bg-[#FAF7F2]"
                  >
                    <span className="font-medium text-[#2C1E16] min-w-0">
                      {c.name} <span className="text-[#6E6259] font-normal">· {c.role}</span>
                    </span>
                    <span className="text-[#1E6E43] font-semibold shrink-0">{c.phone}</span>
                  </a>
                ))}
              </div>
            </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Contact Splendor Interiors on WhatsApp"
        className="flex items-center justify-center gap-2.5 p-3.5 sm:px-4 sm:py-3 min-w-[52px] min-h-[52px] sm:min-h-[48px] rounded-full bg-[#1E6E43] text-white shadow-xl hover:bg-[#165533] transition-transform hover:scale-105 active:scale-95"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="text-sm font-semibold hidden sm:inline">WhatsApp Us</span>
      </button>
    </div>
  );
}
