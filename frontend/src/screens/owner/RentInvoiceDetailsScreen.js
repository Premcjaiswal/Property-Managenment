import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import Button from '../../components/ui/button';
import Input from '../../components/ui/input';
import Label from '../../components/ui/label';
import Select from '../../components/ui/select';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const RentInvoiceDetailsScreen = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);
  
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    status: '',
    paymentMethod: '',
    proofOfPayment: '',
    lateFee: 0,
    notes: ''
  });

  useEffect(() => {
    loadInvoice();
    // eslint-disable-next-line
  }, [id]);

  const loadInvoice = async () => {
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

      const foundInvoice = (data || []).find(inv => inv._id === id);
      if (!foundInvoice) {
        setError('Invoice not found');
        setLoading(false);
        return;
      }

      setInvoice(foundInvoice);
      setFormData({
        status: foundInvoice.status || 'unpaid',
        paymentMethod: foundInvoice.paymentMethod || '',
        proofOfPayment: foundInvoice.proofOfPayment || '',
        lateFee: foundInvoice.lateFee || 0,
        notes: foundInvoice.notes || ''
      });
      setLoading(false);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load invoice');
      setLoading(false);
    }
  };

  const updateInvoice = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setError('');

    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      
      const payload = {
        ...formData,
        lateFee: Number(formData.lateFee)
      };

      if (formData.status === 'paid' && !invoice.paymentDate) {
        payload.paymentDate = new Date();
      }

      await axios.put(`${API_BASE_URL}/api/rent/${id}`, payload, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        }
      });

      await loadInvoice();
      setEditMode(false);
      setUpdating(false);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update invoice');
      setUpdating(false);
    }
  };

  if (loading) return <div className="p-6">Loading invoice details...</div>;
  if (error && !invoice) return <div className="rounded-md border border-red-200 bg-red-50 text-red-700 p-3 m-6">{error}</div>;
  if (!invoice) return <div className="p-6">Invoice not found</div>;

  const statusBadge = (status) => {
    const s = (status || 'unpaid').toLowerCase();
    const cls = s === 'paid' ? 'bg-green-100 text-green-700' : s === 'late' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-800';
    return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{s.toUpperCase()}</span>;
  };

  return (
    <div className="px-4 py-6 md:px-6">
      <div className="mb-4 flex items-center gap-3">
        <Button variant="outline" onClick={() => navigate('/owner/rent')}>Back to Invoices</Button>
      </div>

      <h1 className="mb-4 text-2xl font-semibold text-gray-900">Rent Invoice Details</h1>

      {error && <div className="mb-4 rounded-md border border-red-200 bg-red-50 text-red-700 p-3">{error}</div>}

      <motion.div 
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="rounded-2xl border border-gray-200 bg-white p-6 shadow-md"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="mb-4">
              <div className="text-sm text-gray-500">Property</div>
              <div className="font-medium text-gray-900">{invoice.property?.address?.street || 'N/A'}</div>
              <div className="text-sm text-gray-600">{invoice.property?.address?.city}, {invoice.property?.address?.state}</div>
            </div>

            <div className="mb-4">
              <div className="text-sm text-gray-500">Tenant</div>
              <div className="font-medium text-gray-900">{invoice.tenant?.user?.name || 'N/A'}</div>
              <div className="text-sm text-gray-600">{invoice.tenant?.user?.email || ''}</div>
              <div className="text-sm text-gray-600">{invoice.tenant?.user?.phone || ''}</div>
            </div>

            <div className="mb-4">
              <div className="text-sm text-gray-500">Amount</div>
              <div className="text-2xl font-semibold text-gray-900">₹{invoice.amount}</div>
              {formData.lateFee > 0 && (
                <div className="text-sm text-red-600">+ ₹{formData.lateFee} late fee</div>
              )}
            </div>
          </div>

          <div>
            <div className="mb-4">
              <div className="text-sm text-gray-500">Due Date</div>
              <div className="font-medium text-gray-900">{invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : 'N/A'}</div>
            </div>

            <div className="mb-4">
              <div className="text-sm text-gray-500">Status</div>
              <div>{statusBadge(invoice.status)}</div>
            </div>

            {invoice.paymentDate && (
              <div className="mb-4">
                <div className="text-sm text-gray-500">Payment Date</div>
                <div className="font-medium text-gray-900">{new Date(invoice.paymentDate).toLocaleDateString()}</div>
              </div>
            )}

            {invoice.paymentMethod && (
              <div className="mb-4">
                <div className="text-sm text-gray-500">Payment Method</div>
                <div className="font-medium text-gray-900">{invoice.paymentMethod}</div>
              </div>
            )}

            {invoice.proofOfPayment && (
              <div className="mb-4">
                <div className="text-sm text-gray-500">Proof of Payment</div>
                <div className="text-sm text-gray-900">{invoice.proofOfPayment}</div>
              </div>
            )}

            {invoice.notes && (
              <div className="mb-4">
                <div className="text-sm text-gray-500">Notes</div>
                <div className="text-sm text-gray-900">{invoice.notes}</div>
              </div>
            )}
          </div>
        </div>

        {!editMode ? (
          <div className="mt-6 flex items-center gap-3">
            <Button onClick={() => setEditMode(true)}>Edit Invoice</Button>
          </div>
        ) : (
          <form onSubmit={updateInvoice} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Status</Label>
                <Select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                  <option value="unpaid">Unpaid</option>
                  <option value="paid">Paid</option>
                  <option value="late">Late</option>
                </Select>
              </div>

              <div>
                <Label>Payment Method</Label>
                <Select value={formData.paymentMethod} onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}>
                  <option value="">Select method</option>
                  <option value="cash">Cash</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="check">Check</option>
                  <option value="online">Online</option>
                  <option value="other">Other</option>
                </Select>
              </div>

              <div>
                <Label>Late Fee (₹)</Label>
                <Input type="number" value={formData.lateFee} onChange={(e) => setFormData({ ...formData, lateFee: e.target.value })} placeholder="0" />
              </div>

              <div>
                <Label>Proof of Payment (Reference ID)</Label>
                <Input value={formData.proofOfPayment} onChange={(e) => setFormData({ ...formData, proofOfPayment: e.target.value })} placeholder="Transaction/Ref ID" />
              </div>

              <div className="md:col-span-2">
                <Label>Notes</Label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Additional notes"
                  className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button type="submit" disabled={updating}>
                {updating ? 'Updating...' : 'Update Invoice'}
              </Button>
              <Button type="button" variant="outline" onClick={() => setEditMode(false)}>
                Cancel
              </Button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
};

export default RentInvoiceDetailsScreen;





