import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const TenantListScreen = () => {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchTenants = async () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo) {
          window.location.href = '/login';
          return;
        }

        const { data } = await axios.get(`${API_BASE_URL}/api/tenants`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`
          }
        });

        setTenants(data || []);
        setLoading(false);
      } catch (error) {
        setError(error?.response?.data?.message || 'Failed to load tenants');
        setLoading(false);
      }
    };

    fetchTenants();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (tenants || []).filter((t) => {
      const name = t?.user?.name || '';
      const email = t?.user?.email || '';
      const phone = t?.user?.phone || '';
      const prop = t?.property?.address?.street || '';
      const matchesQuery = !q || [name, email, phone, prop].some((s) => String(s).toLowerCase().includes(q));
      const matchesStatus = statusFilter === 'all' || (t?.active ? 'active' : 'inactive') === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [tenants, query, statusFilter]);

  if (loading) return (
    <div className="space-y-4">
      <div className="h-7 w-40 bg-gray-200 rounded animate-pulse" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2 h-10 bg-gray-200 rounded animate-pulse" />
        <div className="h-10 bg-gray-200 rounded animate-pulse" />
      </div>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-12 border-b last:border-b-0 bg-gray-50 animate-pulse" />
        ))}
      </div>
    </div>
  );
  if (error) return <div className="rounded-md border border-red-200 bg-red-50 text-red-700 p-3">{error}</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Tenants</h1>
        <Link to="/owner/tenants/create" className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">Add Tenant</Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, phone, property..."
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-md border border-gray-200 bg-white p-6 text-center text-gray-600">No tenants found</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tenant</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lease Period</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Monthly Rent</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((tenant) => (
                <tr key={tenant._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{tenant.user?.name}</div>
                    <div className="text-sm text-gray-500">{tenant.user?.email}</div>
                    <div className="text-sm text-gray-500">{tenant.user?.phone}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-gray-900">{tenant.property?.address?.street}</div>
                    <div className="text-sm text-gray-500">{tenant.property?.address?.city}, {tenant.property?.address?.state}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    <div>From: {tenant.moveInDate ? new Date(tenant.moveInDate).toLocaleDateString() : '-'}</div>
                    <div>To: {tenant.moveOutDate ? new Date(tenant.moveOutDate).toLocaleDateString() : '-'}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-900">-</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${tenant.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>{tenant.active ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/owner/tenants/${tenant._id}`} className="inline-flex items-center justify-center rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700">View Details</Link>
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

export default TenantListScreen;