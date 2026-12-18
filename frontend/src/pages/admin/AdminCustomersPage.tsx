import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, Trash2 } from 'lucide-react';
import { api, getApiErrorMessage } from '../../lib/api';
import { useStore } from '../../context/StoreContext';
import { useSEO } from '../../hooks/useSEO';
import type { CustomerInquiry } from '../../types';

interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  createdAt: string;
}

const INQUIRY_STATUSES: CustomerInquiry['status'][] = ['New', 'Contacted', 'Converted', 'Closed'];

export function AdminCustomersPage({
  initialTab = 'customers',
}: {
  initialTab?: 'customers' | 'inquiries';
}) {
  useSEO({
    title:
      initialTab === 'inquiries'
        ? 'Customer Enquiries | Splendor Admin'
        : 'Customers & Enquiries | Splendor Admin',
  });
  const { showToast } = useStore();
  const [tab, setTab] = useState<'customers' | 'inquiries'>(initialTab);
  const [statusFilter, setStatusFilter] = useState('');
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [inquiries, setInquiries] = useState<CustomerInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [custRes, inqRes] = await Promise.all([
          api.get('/admin/customers'),
          api.get(
            `/admin/inquiries${statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : ''}`
          ),
        ]);
        setCustomers(custRes.data.customers || []);
        setInquiries(inqRes.data.inquiries || []);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Could not load customer & enquiry records.'));
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [statusFilter]);

  const updateInquiryStatus = async (id: string, status: CustomerInquiry['status']) => {
    try {
      const res = await api.patch(`/admin/inquiries/${id}`, { status });
      setInquiries((prev) => prev.map((i) => (i.id === id ? res.data.inquiry : i)));
      showToast(`Enquiry marked as ${status}`);
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!confirm('Delete this customer enquiry permanently?')) return;
    try {
      await api.delete(`/admin/inquiries/${id}`);
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      showToast('Enquiry deleted', 'info');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete enquiry'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1F1A17]">
            {tab === 'inquiries' ? 'Customer Enquiries' : 'Customers & Enquiries'}
          </h1>
          <p className="text-xs text-[#6E6259]">
            Review customer product enquiries, interior design leads, and registered accounts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('inquiries')}
            className={`px-4 py-2 rounded-full text-xs font-semibold ${
              tab === 'inquiries' ? 'bg-[#2C1E16] text-white' : 'bg-white border border-[#D8CDBE]'
            }`}
          >
            Enquiries ({inquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('customers')}
            className={`px-4 py-2 rounded-full text-xs font-semibold ${
              tab === 'customers' ? 'bg-[#2C1E16] text-white' : 'bg-white border border-[#D8CDBE]'
            }`}
          >
            Registered Users ({customers.length})
          </button>
        </div>
      </div>

      {tab === 'inquiries' && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter('')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
              statusFilter === '' ? 'bg-[#B5945B] text-[#1F1A17]' : 'bg-white border border-[#D8CDBE]'
            }`}
          >
            All Statuses
          </button>
          {INQUIRY_STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                statusFilter === st
                  ? 'bg-[#B5945B] text-[#1F1A17]'
                  : 'bg-white border border-[#D8CDBE]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-[#FDF4F3] border border-[#E8C0BC] text-xs text-[#8E2B22]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-[#E3D9C8] p-8 text-sm">Loading...</div>
      ) : tab === 'customers' ? (
        <div className="bg-white rounded-2xl border border-[#E3D9C8] overflow-x-auto">
          {customers.length === 0 ? (
            <div className="p-8 text-sm text-[#6E6259]">No registered users yet.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F2] border-b border-[#E3D9C8] uppercase text-[#6E6259]">
                <tr>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">Email</th>
                  <th className="p-3.5">Phone</th>
                  <th className="p-3.5">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECE2]">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="p-3.5 font-semibold text-[#1F1A17]">{c.name}</td>
                    <td className="p-3.5">{c.email}</td>
                    <td className="p-3.5">{c.phone || '—'}</td>
                    <td className="p-3.5">{new Date(c.createdAt).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E3D9C8] p-8 text-sm text-[#6E6259]">
              No customer enquiries match this filter.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div
                key={inq.id}
                className="bg-white rounded-2xl border border-[#E3D9C8] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] uppercase tracking-wider font-semibold text-[#94743D]">
                        {inq.inquiryType}
                      </span>
                      <span className="text-[11px] text-[#6E6259]">
                        · {new Date(inq.createdAt).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-semibold text-[#1F1A17]">
                      {inq.subject}
                    </h3>

                    {(inq.productName || inq.product) && (
                      <p className="text-xs text-[#4A3528]">
                        Interested Product:{' '}
                        {inq.product?.slug ? (
                          <Link
                            to={`/product/${inq.product.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#94743D] hover:underline"
                          >
                            {inq.productName || inq.product.name}
                          </Link>
                        ) : (
                          <span className="font-semibold">{inq.productName}</span>
                        )}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#4A3528] pt-0.5">
                      <span className="font-semibold text-[#1F1A17]">{inq.name}</span>
                      <a
                        href={`tel:${inq.phone}`}
                        className="inline-flex items-center gap-1 text-[#94743D] font-semibold hover:underline"
                      >
                        <Phone className="w-3.5 h-3.5" /> {inq.phone}
                      </a>
                      {inq.email && (
                        <a
                          href={`mailto:${inq.email}`}
                          className="inline-flex items-center gap-1 text-[#6E6259] hover:text-[#1F1A17]"
                        >
                          <Mail className="w-3.5 h-3.5" /> {inq.email}
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={inq.status}
                      onChange={(e) =>
                        void updateInquiryStatus(inq.id, e.target.value as CustomerInquiry['status'])
                      }
                      aria-label="Enquiry status"
                      className="px-3 py-1.5 rounded-full bg-[#FAF7F2] border border-[#D8CDBE] text-xs font-semibold"
                    >
                      {INQUIRY_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => void handleDeleteInquiry(inq.id)}
                      className="p-2 rounded-full hover:bg-red-50 text-red-700"
                      aria-label="Delete enquiry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-[#4A3528] bg-[#FAF7F2] p-3.5 rounded-xl">
                  {inq.message}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
