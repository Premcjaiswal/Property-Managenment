import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, Button, Badge } from 'react-bootstrap';
import { motion } from 'framer-motion';
import UIButton from '../../components/ui/button';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const PropertyDetailsScreen = () => {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo) {
          window.location.href = '/login';
          return;
        }
        const { data } = await axios.get(`${API_BASE_URL}/api/properties/${id}`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`
          }
        });
        setProperty(data);
        setLoading(false);
      } catch (error) {
        setError(error?.response?.data?.message || 'Failed to load property');
        setLoading(false);
      }
    };
    fetchProperty();
  }, [id]);

  const statusBadge = (status) => {
    const map = { available: 'success', occupied: 'danger', maintenance: 'warning' };
    return <Badge bg={map[status] || 'secondary'}>{status}</Badge>;
  };

  const generateInvoice = async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (!userInfo) { window.location.href = '/login'; return; }
      // Find active tenant for this property
      const { data: ownerTenants } = await axios.get(`${API_BASE_URL}/api/tenants`, {
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` }
      });
      const tenant = (ownerTenants || []).find(t => t.property?._id === property._id && t.active);
      if (!tenant) { alert('No active tenant for this property'); return; }
      // Create single invoice defaulting to property rent, due in 7 days
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 7);
      await axios.post(`${API_BASE_URL}/api/rent`, {
        tenantId: tenant._id,
        dueDate,
        notes: 'Monthly rent'
      }, {
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` }
      });
      alert('Invoice generated');
    } catch (e) {
      alert(e?.response?.data?.message || 'Failed to generate invoice');
    }
  };

  const [currentTenant, setCurrentTenant] = useState(null);
  useEffect(() => {
    const loadTenant = async () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo || !property) return;
        const { data: ownerTenants } = await axios.get(`${API_BASE_URL}/api/tenants`, {
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` }
        });
        const t = (ownerTenants || []).find(x => x.property?._id === property._id && x.active);
        setCurrentTenant(t || null);
      } catch (_) {}
    };
    loadTenant();
  }, [property]);

  const endTenancy = async () => {
    try {
      if (!currentTenant) return;
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      await axios.put(`${API_BASE_URL}/api/tenants/${currentTenant._id}`, { active: false }, {
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` }
      });
      alert('Tenancy ended');
      window.location.reload();
    } catch (e) {
      alert(e?.response?.data?.message || 'Failed to end tenancy');
    }
  };

  if (loading) return <div>Loading property...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!property) return null;

  return (
    <div className="px-2">
      <div className="my-4 flex items-center justify-between">
        <h1 className="mb-0 text-2xl font-semibold text-gray-900">{property.address?.street}</h1>
        <div>{statusBadge(property.status)}</div>
      </div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="mb-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="text-sm text-gray-500">Full Address</div>
            <div className="font-medium text-gray-900">{property.address?.street}</div>
            <div className="text-gray-700">{property.address?.city}, {property.address?.state} {property.address?.zipCode}</div>
            <div className="mt-3 text-sm text-gray-500">Type</div>
            <div className="font-medium text-gray-900">{property.type}</div>
            <div className="mt-3 text-sm text-gray-500">Monthly Rent</div>
            <div className="font-medium text-gray-900">₹{property.rent}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Size</div>
            <div className="font-medium text-gray-900">{property.size} sqft</div>
            {property.description && (
              <div className="mt-3">
                <div className="text-sm text-gray-500">Description</div>
                <div className="text-gray-800">{property.description}</div>
              </div>
            )}
            {Array.isArray(property.amenities) && property.amenities.length > 0 && (
              <div className="mt-3">
                <div className="text-sm text-gray-500">Amenities</div>
                <div className="text-gray-800">{property.amenities.join(', ')}</div>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {currentTenant && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, delay: 0.05 }} className="mb-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-md">
          <div className="mb-3 text-lg font-medium text-gray-900">Current Tenant</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="text-sm text-gray-500">Name</div>
              <div className="font-medium text-gray-900">{currentTenant.user?.name}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Email</div>
              <div className="text-gray-800">{currentTenant.user?.email}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Phone</div>
              <div className="text-gray-800">{currentTenant.user?.phone}</div>
            </div>
          </div>
          <div className="mt-4">
            <UIButton variant="outline" onClick={endTenancy}>End Tenancy</UIButton>
          </div>
        </motion.div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Link to={`/owner/properties/${property._id}/edit`}>
          <UIButton variant="outline">Edit Property</UIButton>
        </Link>
        <Link to="/owner/tenants/create">
          <UIButton>Add Tenant</UIButton>
        </Link>
        {property.status === 'occupied' && (
          <UIButton variant="outline" onClick={generateInvoice}>Generate Invoice</UIButton>
        )}
        <Link to="/owner/rent">
          <UIButton variant="outline">View Invoices</UIButton>
        </Link>
      </div>
    </div>
  );
};

export default PropertyDetailsScreen;
