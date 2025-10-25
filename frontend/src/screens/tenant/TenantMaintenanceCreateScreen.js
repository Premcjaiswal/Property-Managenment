import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import Input from '../../components/ui/input';
import Label from '../../components/ui/label';
import Select from '../../components/ui/select';
import Button from '../../components/ui/button';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const TenantMaintenanceCreateScreen = () => {
  const [propertyId, setPropertyId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('plumbing');
  const [priority, setPriority] = useState('medium');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo) { window.location.href = '/login'; return; }
        // get current rental to set property id
        const { data } = await axios.get(`${API_BASE_URL}/api/tenants/my-rental`, {
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` }
        });
        setPropertyId(data?.property?._id || '');
      } catch (e) {
        setError(e?.response?.data?.message || 'Failed to load current rental');
      }
    };
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      await axios.post(`${API_BASE_URL}/api/maintenance`, { propertyId, title, description, category, priority }, {
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` }
      });
      setLoading(false);
      window.location.href = '/maintenance';
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to create maintenance request');
      setLoading(false);
    }
  };

  return (
    <div className="px-4 py-6 md:px-6">
      <h1 className="mb-4 text-2xl font-semibold text-gray-900">New Maintenance Request</h1>
      {error && <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-red-700">{error}</div>}
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 8, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="rounded-2xl border border-gray-200 bg-white p-6 shadow-md"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <Label>Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Short summary" />
          </div>
          <div className="md:col-span-2">
            <Label>Description</Label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              placeholder="Describe the issue in detail"
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <Label>Category</Label>
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="plumbing">Plumbing</option>
              <option value="electrical">Electrical</option>
              <option value="appliance">Appliance</option>
              <option value="structural">Structural</option>
              <option value="hvac">HVAC</option>
              <option value="other">Other</option>
            </Select>
          </div>
          <div>
            <Label>Priority</Label>
            <Select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="emergency">Emergency</option>
            </Select>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <Button type="submit" disabled={loading}>{loading ? 'Submitting...' : 'Submit'}</Button>
        </div>
      </motion.form>
    </div>
  );
};

export default TenantMaintenanceCreateScreen;
