import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const RentInvoiceListScreen = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  const load = async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (!userInfo) {
        window.location.href = '/login';
        return;
      }
      const { data } = await axios.get(`${API_BASE_URL}/api/rent/owner`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        }
      });
      setInvoices(data || []);
      setLoading(false);
    } catch (error) {
      setError(error?.response?.data?.message || 'Failed to load rent invoices');
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const markAsPaid = async (id) => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      await axios.put(`${API_BASE_URL}/api/rent/${id}`, { status: 'paid', paymentDate: new Date() }, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        }
      });
      await load();
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to update invoice');
    }
  };

  const bulkGenerate = async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 7);
      await axios.post(`${API_BASE_URL}/api/rent/bulk-generate`, { dueDate, notes: 'Monthly rent' }, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        }
      });
      await load();
      alert('Invoices generated');
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to generate invoices');
    }
  };

  const generateNextMonth = async (tenantId) => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      // Server computes default due from move-in day (next cycle); we can omit dueDate
      await axios.post(`${API_BASE_URL}/api/rent`, { tenantId, notes: 'Monthly rent' }, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        }
      });
      await load();
      alert('Next month invoice generated');
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to generate next invoice');
    }
  };

  if (loading) return (
    <div className="space-y-4">
      <div className="h-7 w-52 bg-gray-200 rounded animate-pulse" />
      <div className="flex gap-2">
        <div className="h-10 w-48 bg-gray-200 rounded animate-pulse" />
        <div className="h-10 w-32 bg-gray-200 rounded animate-pulse" />
      </div>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-12 border-b last:border-b-0 bg-gray-50 animate-pulse" />
        ))}
      </div>
    </div>
  );
  if (error) return <div className="rounded-md border border-red-200 bg-red-50 text-red-700 p-3">{error}</div>;

  const visible = invoices.filter(inv => filter === 'all' ? true : (inv.status || 'unpaid') === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Rent Invoices</h1>
        <div className="flex gap-2">
          <select
            className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="unpaid">Unpaid</option>
            <option value="paid">Paid</option>
            <option value="late">Late</option>
          </select>
          <button onClick={bulkGenerate} className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">Bulk Generate</button>
        </div>
      </div>

      {!visible.length ? (
        <div className="rounded-md border border-gray-200 bg-white p-6 text-center text-gray-600">
          <p className="font-medium">No invoices{filter !== 'all' ? ` (${filter})` : ''}</p>
          <p className="mt-1 text-sm">Use Bulk Generate to create invoices for occupied properties.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tenant</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {visible.map((inv) => (
                <tr key={inv._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{inv.property?.address?.street}</td>
                  <td className="px-4 py-3">{inv.tenant?.user?.name || inv.tenant?.user?.email || '-'}</td>
                  <td className="px-4 py-3">₹{inv.amount}</td>
                  <td className="px-4 py-3">{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : '-'}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${inv.status === 'paid' ? 'bg-green-100 text-green-700' : inv.status === 'late' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-800'}`}>
                      {(inv.status || 'unpaid').toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <a href={`/owner/rent/${inv._id}`} className="inline-flex items-center justify-center rounded-md border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50">View Details</a>
                      {inv.status === 'paid' ? (
                        <button onClick={() => generateNextMonth(inv.tenant?._id)} className="inline-flex items-center justify-center rounded-md border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50">Generate Next</button>
                      ) : (
                        <button onClick={() => markAsPaid(inv._id)} className="inline-flex items-center justify-center rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700">Mark Paid</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default RentInvoiceListScreen;
