import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Mail, Home, Calendar, Users, IndianRupee } from 'lucide-react';
import Input from '../../components/ui/input';
import Label from '../../components/ui/label';
import Select from '../../components/ui/select';
import Button from '../../components/ui/button';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const TenantCreateScreen = () => {
  const [properties, setProperties] = useState([]);
  const [propertyId, setPropertyId] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [moveInDate, setMoveInDate] = useState('');
  const [depositAmount, setDepositAmount] = useState('');
  const [numberOfOccupants, setNumberOfOccupants] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [inviteLink, setInviteLink] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo) {
          window.location.href = '/login';
          return;
        }
        const { data } = await axios.get(`${API_BASE_URL}/api/properties`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`
          }
        });
        setProperties(data || []);
      } catch (error) {
        setError(error?.response?.data?.message || 'Failed to load properties');
      }
    };
    fetchProperties();
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInviteLink('');
    setLoading(true);
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (!userInfo) {
        window.location.href = '/login';
        return;
      }
      await axios.post(`${API_BASE_URL}/api/tenants`, {
        userEmail,
        email: userEmail,
        propertyId,
        moveInDate,
        depositAmount: Number(depositAmount),
        numberOfOccupants: Number(numberOfOccupants)
      }, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        }
      });
      setLoading(false);
      navigate('/owner/tenants');
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to add tenant';
      setError(msg);
      // If user not found or user field missing, get invite link
      const lower = msg.toLowerCase();
      if (lower.includes('not found') || lower.includes('path `user` is required')) {
        try {
          const userInfo = JSON.parse(localStorage.getItem('userInfo'));
          const { data } = await axios.post(`${API_BASE_URL}/api/tenants/invite`, { email: userEmail }, {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${userInfo.token}`
            }
          });
          setInviteLink(data.inviteLink);
        } catch (inviteErr) {
          // ignore
        }
      }
      setLoading(false);
    }
  };

  const availableProps = properties.filter(p => p.status === 'available');

  const copyInvite = async () => {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink);
      alert('Invite link copied to clipboard');
    } catch (_) {
      // ignore
    }
  };

  return (
    <div className="px-4 py-6 md:px-6">
      <div className="mb-4">
        <h1 className="text-2xl font-semibold text-gray-900">Add Tenant</h1>
        <p className="text-sm text-gray-600">Invite or add an existing user to an available property.</p>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-red-700">{error}</div>
      )}
      {inviteLink && (
        <div className="mb-4 flex items-start justify-between gap-3 rounded-md border border-blue-200 bg-blue-50 p-3 text-blue-800">
          <div>
            <div className="font-medium">Tenant not registered</div>
            <div className="text-sm">Share this link to invite them to register:</div>
            <div className="mt-1 break-all text-xs">{inviteLink}</div>
          </div>
          <Button variant="outline" onClick={copyInvite}>Copy</Button>
        </div>
      )}

      <motion.form
        onSubmit={onSubmit}
        initial={{ opacity: 0, y: 8, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="rounded-2xl border border-gray-200 bg-white p-6 shadow-md"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <Label>Tenant Email</Label>
            <div className="relative">
              <Input type="email" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} required placeholder="Enter tenant email" className="pl-9" />
              <Mail className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
            <p className="mt-1 text-xs text-gray-500">This must match the email the tenant uses to log in.</p>
          </div>

          <div>
            <Label>Property</Label>
            <div className="relative">
              <Select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} required>
                <option value="" disabled>Select an available property</option>
                {availableProps.map(p => (
                  <option key={p._id} value={p._id}>{p.address?.street} ({p.address?.city})</option>
                ))}
              </Select>
              <Home className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </div>

          <div>
            <Label>Move-in Date</Label>
            <div className="relative">
              <Input type="date" value={moveInDate} onChange={(e) => setMoveInDate(e.target.value)} required className="pl-9" />
              <Calendar className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </div>

          <div>
            <Label>Deposit Amount (₹)</Label>
            <div className="relative">
              <Input type="number" value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)} required className="pl-9" placeholder="0" />
              <IndianRupee className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </div>

          <div>
            <Label>Number of Occupants</Label>
            <div className="relative">
              <Input type="number" value={numberOfOccupants} onChange={(e) => setNumberOfOccupants(e.target.value)} min={1} required className="pl-9" />
              <Users className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <Button type="button" variant="outline" onClick={() => navigate('/owner/tenants')}>Cancel</Button>
          <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
            <Button type="submit" disabled={loading}>{loading ? 'Adding...' : 'Add Tenant'}</Button>
          </motion.div>
        </div>
      </motion.form>
    </div>
  );
};

export default TenantCreateScreen;
