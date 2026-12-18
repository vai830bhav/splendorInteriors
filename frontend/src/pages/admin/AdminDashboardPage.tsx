import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  FolderTree,
  Inbox,
  MessageSquare,
  Package,
  Users,
} from 'lucide-react';
import { api, getApiErrorMessage } from '../../lib/api';
import { useSEO } from '../../hooks/useSEO';
import type { CustomerInquiry } from '../../types';

export function AdminDashboardPage() {
  useSEO({ title: 'Admin Dashboard | Splendor Interiors' });

  const [stats, setStats] = useState({
    totalInquiries: 0,
    newInquiries: 0,
    totalProducts: 0,
    totalCategories: 0,
    totalCustomers: 0,
  });
  const [recentInquiries, setRecentInquiries] = useState<CustomerInquiry[]>([]);
  const [lowStock, setLowStock] = useState<
    Array<{ id: string; name: string; sku: string; stock: number }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setError('');
      try {
        const res = await api.get('/admin/overview');
        setStats(res.data.stats);
        setRecentInquiries(res.data.recentInquiries || []);
        setLowStock(res.data.lowStockProducts || []);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Failed to load admin overview.'));
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const cards = [
    { label: 'Total Enquiries', value: String(stats.totalInquiries), icon: MessageSquare },
    { label: 'New Enquiries', value: String(stats.newInquiries), icon: Inbox },
    { label: 'Catalog Products', value: String(stats.totalProducts), icon: Package },
    { label: 'Categories', value: String(stats.totalCategories), icon: FolderTree },
    { label: 'Registered Users', value: String(stats.totalCustomers), icon: Users },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1A17]">
            Showroom Overview
          </h1>
          <p className="text-sm text-[#6E6259]">
            Customer enquiries, furniture catalogue inventory, and category management for Splendor
            Interiors.
          </p>
        </div>
        <Link
          to="/admin/inquiries"
          className="px-5 py-2.5 rounded-full bg-[#2C1E16] text-white text-xs font-semibold hover:bg-[#B5945B] hover:text-[#1F1A17] transition-colors"
        >
          Manage All Enquiries →
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-[#FDF4F3] border border-[#E8C0BC] text-xs text-[#8E2B22]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-32 rounded-2xl bg-white border border-[#E3D9C8] animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {cards.map((c) => (
            <div key={c.label} className="bg-white rounded-2xl border border-[#E3D9C8] p-5 space-y-2">
              <div className="flex items-center justify-between text-[#6E6259]">
                <span className="text-xs font-medium">{c.label}</span>
                <c.icon className="w-4 h-4 text-[#B5945B]" />
              </div>
              <p className="text-2xl font-bold text-[#1F1A17]">{c.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 bg-white rounded-2xl border border-[#E3D9C8] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold">Recent Customer Enquiries</h2>
            <Link
              to="/admin/inquiries"
              className="text-xs font-semibold text-[#94743D] hover:underline"
            >
              View &amp; Manage →
            </Link>
          </div>

          {recentInquiries.length === 0 ? (
            <p className="text-sm text-[#6E6259]">No customer enquiries submitted yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#EFE9DF] text-[#6E6259] uppercase">
                  <tr>
                    <th className="py-2.5 pr-3">Customer</th>
                    <th className="py-2.5 pr-3">Product / Subject</th>
                    <th className="py-2.5 pr-3">Date &amp; Time</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5EFE6]">
                  {recentInquiries.map((inq) => (
                    <tr key={inq.id}>
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-[#1F1A17]">{inq.name}</p>
                        <p className="text-[11px] text-[#6E6259]">{inq.phone}</p>
                      </td>
                      <td className="py-3 pr-3">
                        <p className="font-medium text-[#2C1E16]">
                          {inq.productName || inq.product?.name || inq.subject}
                        </p>
                      </td>
                      <td className="py-3 pr-3 text-[#6E6259]">
                        {new Date(inq.createdAt).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FAF7F2] border border-[#D8CDBE] font-semibold">
                          {inq.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="xl:col-span-4 bg-white rounded-2xl border border-[#E3D9C8] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[#B5945B]" /> Low Stock
            </h2>
            <Link to="/admin/inventory" className="text-xs font-semibold text-[#94743D]">
              Manage Stock →
            </Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="text-sm text-[#6E6259]">All active products are well stocked.</p>
          ) : (
            <ul className="space-y-2.5 text-xs">
              {lowStock.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F2] border border-[#EFE9DF]"
                >
                  <div>
                    <p className="font-semibold text-[#1F1A17]">{p.name}</p>
                    <p className="text-[#6E6259]">{p.sku}</p>
                  </div>
                  <span className="font-bold text-[#8E2B22]">{p.stock} left</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
