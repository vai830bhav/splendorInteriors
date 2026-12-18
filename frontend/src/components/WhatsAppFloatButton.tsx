import { useState } from 'react';
import { MessageCircle, X, ExternalLink } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../lib/format';

export function WhatsAppFloatButton() {
  const { config } = useStore();
  const [open, setOpen] = useState(false);

  const primaryPhone = config?.primaryWhatsappNumber || '8341162234';
  const primaryName = config?.primaryWhatsappName || 'Chinni';
  const contacts = config?.contacts || [
    { name: 'Chinni', phone: '8341162234', role: 'Design & Sales Lead' },
    { name: 'Sudhakar', phone: '9866237360', role: 'Furniture & Custom Orders' },
    { name: 'Manohar', phone: '9491115400', role: 'Interior Projects & Delivery' },
  ];

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="w-80 bg-white rounded-2xl shadow-2xl border border-[#E3D9C8] overflow-hidden">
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
              href={buildWhatsAppUrl(
                primaryPhone,
                'Hello Splendor Interiors! I would like to enquire about furniture pricing and availability.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] hover:bg-[#EFE9DF] border border-[#E3D9C8] text-[#2C1E16] font-medium"
            >
              <span>Ask About Furniture / Pricing</span>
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
                    className="flex items-center justify-between text-xs py-1.5 px-2 rounded-lg hover:bg-[#FAF7F2]"
                  >
                    <span className="font-medium text-[#2C1E16]">
                      {c.name} <span className="text-[#6E6259] font-normal">· {c.role}</span>
                    </span>
                    <span className="text-[#1E6E43] font-semibold">{c.phone}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Contact Splendor Interiors on WhatsApp"
        className="flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#1E6E43] text-white shadow-xl hover:bg-[#165533] transition-transform hover:scale-105"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="text-sm font-semibold hidden sm:inline">WhatsApp Us</span>
      </button>
    </div>
  );
}
