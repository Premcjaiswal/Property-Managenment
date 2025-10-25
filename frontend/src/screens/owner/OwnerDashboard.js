import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Building2, Users, Wrench, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const OwnerDashboard = () => {
  const [stats, setStats] = useState({
    properties: 0,
    tenants: 0,
    maintenance: 0,
    pendingRent: 0
  });
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = useCallback(async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (!userInfo) {
        window.location.href = '/login';
        return;
      }

      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userInfo.token}`
      };

      const [propertiesRes, tenantsRes, maintenanceRes, rentRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/properties`, { headers }),
        axios.get(`${API_BASE_URL}/api/tenants`, { headers }),
        axios.get(`${API_BASE_URL}/api/maintenance/owner`, { headers }),
        axios.get(`${API_BASE_URL}/api/rent/owner`, { headers })
      ]);

      const properties = propertiesRes.data || [];
      const tenants = tenantsRes.data || [];
      const maintenance = maintenanceRes.data || [];
      const rentInvoices = rentRes.data || [];

      const pendingRentCount = (rentInvoices || []).filter(i => (i.status || 'unpaid') !== 'paid').length;
      const unresolvedMaintenance = (maintenance || []).filter(m => {
        const st = (m.status || '').toLowerCase();
        return st !== 'closed' && st !== 'completed';
      }).length;
      const activeTenants = (tenants || []).filter(t => t.active).length;

      setStats({
        properties: properties.length,
        tenants: activeTenants,
        maintenance: unresolvedMaintenance,
        pendingRent: pendingRentCount
      });

      const activityItems = [];
      maintenance.forEach(m => {
        activityItems.push({
          type: 'maintenance',
          title: m.title || 'Maintenance Request',
          subtitle: `Property: ${m?.property?.address?.street || ''}`.trim(),
          status: m.status || 'open',
          date: new Date(m.updatedAt || m.createdAt || Date.now())
        });
      });
      rentInvoices.forEach(inv => {
        activityItems.push({
          type: 'rent',
          title: inv.status === 'paid' ? 'Rent Payment Received' : 'Rent Invoice Generated',
          subtitle: inv?.tenant?.user?.name ? `Tenant: ${inv.tenant.user.name}` : `Property: ${inv?.property?.address?.street || ''}`,
          status: inv.status || 'unpaid',
          date: new Date(inv.updatedAt || inv.createdAt || inv.dueDate || Date.now())
        });
      });
      properties.forEach(p => {
        activityItems.push({
          type: 'property',
          title: 'Property Added',
          subtitle: p?.address?.street || 'New property',
          status: p.status || 'available',
          date: new Date(p.createdAt || Date.now())
        });
      });

      activityItems.sort((a, b) => b.date - a.date);
      setActivities(activityItems.slice(0, 6));

      setLoading(false);
    } catch (error) {
      setError(error?.response?.data?.message || 'Failed to load dashboard data');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
    const id = setInterval(fetchDashboardData, 10000); // 10s poll
    return () => clearInterval(id);
  }, [fetchDashboardData]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-7 w-48 bg-gray-200 rounded animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl border border-gray-200 bg-white p-4">
              <div className="h-full w-full bg-gray-100 rounded animate-pulse" />
            </div>
          ))}
        </div>
        <div className="space-y-3">
          <div className="h-6 w-56 bg-gray-200 rounded animate-pulse" />
          <div className="rounded-xl border border-gray-200 bg-white p-3 space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-10 bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }
  if (error) return <div className="rounded-md border border-red-200 bg-red-50 text-red-700 p-3">{error}</div>;

  const statusBadge = (type, status) => {
    if (type === 'maintenance') {
      const map = { pending: 'bg-yellow-100 text-yellow-800', open: 'bg-yellow-100 text-yellow-800', in_progress: 'bg-blue-100 text-blue-700', completed: 'bg-green-100 text-green-700', closed: 'bg-green-100 text-green-700' };
      const labelMap = { pending: 'Pending', open: 'Pending', in_progress: 'Working', completed: 'Resolved', closed: 'Resolved' };
      const cls = map[status] || 'bg-gray-100 text-gray-700';
      return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{labelMap[status] || 'Unknown'}</span>;
    }
    if (type === 'rent') {
      const map = { paid: 'bg-green-100 text-green-700', overdue: 'bg-red-100 text-red-700', late: 'bg-red-100 text-red-700', unpaid: 'bg-yellow-100 text-yellow-800' };
      const cls = map[status] || 'bg-yellow-100 text-yellow-800';
      return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{(status || 'UNPAID').toUpperCase()}</span>;
    }
    const map = { available: 'bg-gray-100 text-gray-700', occupied: 'bg-red-100 text-red-700', maintenance: 'bg-yellow-100 text-yellow-800' };
    const cls = map[status] || 'bg-gray-100 text-gray-700';
    return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{(status || 'available').replace('_', ' ')}</span>;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-gray-900">Owner Dashboard</h1>
        {stats.properties === 0 && (
          <div className="rounded-md border border-blue-200 bg-blue-50 text-blue-800 p-3">
            You have no properties yet. <Link className="underline font-medium" to="/owner/properties/create">Add your first property</Link> to begin managing Tenants and maintenance.
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Properties', value: stats.properties, icon: Building2, to: '/owner/properties' },
          { label: 'Tenants', value: stats.tenants, icon: Users, to: '/owner/tenants' },
          { label: 'Maintenance', value: stats.maintenance, icon: Wrench, to: '/owner/maintenance' },
          { label: 'Pending Rent', value: stats.pendingRent, icon: Wallet, to: '/owner/rent' }
        ].map((item, idx) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * idx }}
            className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
          >
            <Link to={item.to} className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{item.label}</p>
                <p className="mt-2 text-3xl font-semibold text-gray-900">{item.value}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-blue-50 text-blue-600 grid place-items-center">
                <item.icon className="h-5 w-5" />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Recent Activities</h2>
        {activities.length === 0 ? (
          <div className="rounded-md border border-gray-200 bg-white p-4 text-gray-600">No recent activity yet.</div>
        ) : (
          <div className="rounded-xl border border-gray-200 bg-white p-2">
            {activities.map((a, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.03 * idx }}
                className="flex items-center justify-between gap-4 p-3 rounded-md hover:bg-gray-50"
              >
                <div>
                  <p className="font-medium text-gray-900">{a.title}</p>
                  <p className="text-sm text-gray-500">{a.subtitle}</p>
                </div>
                {statusBadge(a.type, a.status)}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OwnerDashboard;