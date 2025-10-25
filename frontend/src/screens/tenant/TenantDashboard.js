import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import Button from '../../components/ui/button';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const TenantDashboard = () => {
  const [rentalInfo, setRentalInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTenantData = async () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo) {
          window.location.href = '/login';
          return;
        }

        const { data } = await axios.get(`${API_BASE_URL}/api/tenants/my-rental`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`
          }
        });

        setRentalInfo(data || null);
        setLoading(false);
      } catch (error) {
        if (error?.response?.status === 404) {
          setRentalInfo(null);
          setLoading(false);
          return;
        }
        setError(error?.response?.data?.message || 'Failed to load tenant data');
        setLoading(false);
      }
    };

    fetchTenantData();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;
  if (error) return <div className="rounded-md border border-red-200 bg-red-50 p-3 text-red-700">{error}</div>;

  return (
    <div className="px-4 py-6 md:px-6">
      <h1 className="mb-4 text-2xl font-semibold text-gray-900">Tenant Dashboard</h1>
      {rentalInfo ? (
        <>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="mb-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-md">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-500">Property Address</div>
                <div className="mt-1 font-medium text-gray-900">{rentalInfo.property?.address?.street}</div>
                <div className="text-gray-700">{rentalInfo.property?.address?.city}, {rentalInfo.property?.address?.state}</div>
                <div className="mt-3 text-sm text-gray-500">Monthly Rent</div>
                <div className="font-medium text-gray-900">{rentalInfo.property?.rent ? `₹${rentalInfo.property.rent}` : '-'}</div>
              </div>
              <div className="flex items-end justify-end">
                <Link to="/tenant/rent">
                  <Button>View/Pay Rent</Button>
                </Link>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, delay: 0.05 }} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-md">
            <div className="flex items-center justify-between">
              <div className="text-lg font-medium text-gray-900">Maintenance</div>
              <div className="flex items-center gap-2">
                <Link to="/maintenance">
                  <Button variant="outline">View Requests</Button>
                </Link>
                <Link to="/maintenance/create">
                  <Button>Raise Request</Button>
                </Link>
              </div>
            </div>
          </motion.div>
        </>
      ) : (
        <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-blue-800">You are not currently renting any properties.</div>
      )}
    </div>
  );
};

export default TenantDashboard;