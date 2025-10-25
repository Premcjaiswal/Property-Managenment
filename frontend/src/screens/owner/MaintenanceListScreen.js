import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const MaintenanceListScreen = () => {
  const [maintenanceRequests, setMaintenanceRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    const fetchMaintenanceRequests = async () => {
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

        setIsOwner(userInfo.role === 'owner');
        const endpoint = userInfo.role === 'owner' 
          ? `${API_BASE_URL}/api/maintenance/owner`
          : `${API_BASE_URL}/api/maintenance/tenant`;

        const { data } = await axios.get(endpoint, { headers });

        setMaintenanceRequests(data || []);
        setLoading(false);
      } catch (error) {
        if (error?.response?.status === 403) {
          setMaintenanceRequests([]);
          setLoading(false);
          return;
        }
        setError(error?.response?.data?.message || 'Failed to load maintenance requests');
        setLoading(false);
      }
    };

    fetchMaintenanceRequests();
  }, []);

  const priorityPill = (priority) => {
    const p = (priority || '').toLowerCase();
    const map = { high: 'bg-red-100 text-red-700', medium: 'bg-yellow-100 text-yellow-800', low: 'bg-green-100 text-green-700' };
    const cls = map[p] || 'bg-gray-100 text-gray-700';
    const label = p ? p.charAt(0).toUpperCase() + p.slice(1) : 'Unknown';
    return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{label}</span>;
  };

  const statusPill = (status) => {
    const s = (status || '').toLowerCase();
    const map = {
      open: { cls: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
      pending: { cls: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
      in_progress: { cls: 'bg-blue-100 text-blue-700', label: 'Working' },
      completed: { cls: 'bg-green-100 text-green-700', label: 'Resolved' },
      closed: { cls: 'bg-green-100 text-green-700', label: 'Resolved' }
    };
    const cfg = map[s] || { cls: 'bg-gray-100 text-gray-700', label: 'Unknown' };
    return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${cfg.cls}`}>{cfg.label}</span>;
  };

  const filteredRequests = filter === 'all' 
    ? maintenanceRequests 
    : maintenanceRequests.filter(request => (request.status || '').toLowerCase() === filter);

  if (loading) return <div className="text-gray-600">Loading maintenance requests...</div>;
  if (error) return <div className="rounded-md border border-red-200 bg-red-50 text-red-700 p-3">{error}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Maintenance Requests</h1>
      </div>

      <div className="max-w-sm">
        <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Status</label>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        >
          <option value="all">All Requests</option>
          <option value="open">Pending</option>
          <option value="in_progress">Working</option>
          <option value="closed">Resolved</option>
        </select>
      </div>

      {filteredRequests.length === 0 ? (
        <div className="rounded-md border border-gray-200 bg-white p-6 text-center text-gray-600">
          <p className="font-medium">No maintenance requests found</p>
          {filter !== 'all' && <p className="text-sm">Try changing your filter selection</p>}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Issue</th>
                {isOwner && <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tenant</th>}
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredRequests.map((request) => (
                <tr key={request._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="text-gray-900">{request.property?.address?.street}</div>
                    <div className="text-sm text-gray-500">{request.property?.address?.city}, {request.property?.address?.state}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-gray-900">{request.title}</div>
                    <div className="text-sm text-gray-500">{request.category}</div>
                  </td>
                  {isOwner && (
                    <td className="px-4 py-3">
                      <div className="text-gray-900">{request.tenant?.name || request.tenant?.email}</div>
                    </td>
                  )}
                  <td className="px-4 py-3">{priorityPill(request.priority)}</td>
                  <td className="px-4 py-3">{statusPill(request.status)}</td>
                  <td className="px-4 py-3">{request.createdAt ? new Date(request.createdAt).toLocaleDateString() : '-'}</td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`${isOwner ? '/owner/maintenance' : '/maintenance'}/${request._id}`} className="inline-flex items-center justify-center rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700">View Details</Link>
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

export default MaintenanceListScreen;