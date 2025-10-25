import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import Button from '../../components/ui/button';
import Input from '../../components/ui/input';
import Select from '../../components/ui/select';
 

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const TenantRentScreen = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [nextDue, setNextDue] = useState(null);

  const load = async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (!userInfo) {
        window.location.href = '/login';
        return;
      }
      const { data } = await axios.get(`${API_BASE_URL}/api/rent/tenant`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        }
      });
      const list = data || [];
      setInvoices(list);
      // compute next due as the earliest unpaid/late dueDate in future, else null
      const unpaid = list.filter(i => (i.status || 'unpaid') !== 'paid' && i.dueDate).sort((a,b)=> new Date(a.dueDate)-new Date(b.dueDate));
      setNextDue(unpaid.length ? new Date(unpaid[0].dueDate) : null);
      setLoading(false);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load rent invoices');
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submitProof = async (id, paymentMethod, proofOfPayment, setSubmitting) => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      await axios.put(`${API_BASE_URL}/api/rent/${id}`, { paymentMethod, proofOfPayment }, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        }
      });
      await load();
      if (setSubmitting) setSubmitting(false);
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to submit payment proof');
      if (setSubmitting) setSubmitting(false);
    }
  };

  if (loading) return <div>Loading invoices...</div>;
  if (error) return <div className="rounded-md border border-red-200 bg-red-50 p-3 text-red-700">{error}</div>;

  if (!invoices.length) {
    return (
      <div className="text-center py-5">
        <h3>No rent invoices</h3>
      </div>
    );
  }

  const today = new Date();
  const warning = nextDue && (nextDue - today) / (1000*60*60*24) <= 10 && (nextDue - today) > 0;
  const unpaidList = invoices.filter(i => (i.status || 'unpaid') !== 'paid').sort((a,b)=> new Date(a.dueDate)-new Date(b.dueDate));
  const primaryInvoice = unpaidList[0];

  return (
    <div className="px-4 py-6 md:px-6">
      <h1 className="mb-4 text-2xl font-semibold text-gray-900">My Rent</h1>
      {nextDue && (
        <div className={`mb-4 rounded-md border ${warning ? 'border-amber-200 bg-amber-50 text-amber-800' : 'border-blue-200 bg-blue-50 text-blue-800'} p-3`}>Next due on {nextDue.toLocaleDateString()} {warning ? '– pay within 10 days to avoid charges' : ''}</div>
      )}
      {primaryInvoice && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="mb-4 rounded-2xl border border-blue-200 bg-white p-6 shadow-md">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-sm text-gray-500">Amount due</div>
              <div className="text-2xl font-semibold text-gray-900">₹{primaryInvoice.amount}</div>
              <div className="text-sm text-gray-600">{primaryInvoice.property?.address?.street}</div>
            </div>
            <div className="w-full md:w-auto">
              <PaymentFormRow invoiceId={primaryInvoice._id} onSubmit={submitProof} />
              <div className="mt-1 text-xs text-gray-500">Enter the transaction/reference ID and submit. Status will show Pending until owner approves.</div>
            </div>
          </div>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-md">
        <div className="hidden md:grid grid-cols-12 gap-3 border-b pb-2 text-xs font-medium text-gray-500">
          <div className="col-span-4">Property</div>
          <div className="col-span-2">Amount</div>
          <div className="col-span-2">Due</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-2">Payment</div>
        </div>
        <div className="divide-y">
          {invoices.map(inv => (
            <div key={inv._id} className="grid grid-cols-1 md:grid-cols-12 gap-3 py-3">
              <div className="md:col-span-4">
                <div className="font-medium text-gray-900">{inv.property?.address?.street}</div>
                <div className="text-sm text-gray-600">{inv.property?.address?.city}</div>
              </div>
              <div className="md:col-span-2">₹{inv.amount}</div>
              <div className="md:col-span-2">{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : '-'}</div>
              <div className="md:col-span-2">
                {
                  (() => {
                    const s = (inv.status || 'unpaid').toLowerCase();
                    const label = s === 'paid' ? 'PAID' : s === 'pending' || s === 'submitted' ? 'PENDING APPROVAL' : s.toUpperCase();
                    const cls = s === 'paid' ? 'bg-green-100 text-green-700' : s === 'pending' || s === 'submitted' ? 'bg-amber-100 text-amber-700' : s === 'late' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700';
                    return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{label}</span>;
                  })()
                }
              </div>
              <div className="md:col-span-2">
                {inv.status === 'paid' ? (
                  <span className="text-gray-500 text-sm">Paid</span>
                ) : (
                  <PaymentFormRow invoiceId={inv._id} onSubmit={submitProof} />
                )}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

const PaymentFormRow = ({ invoiceId, onSubmit }) => {
  const [method, setMethod] = useState('online');
  const [proof, setProof] = useState('');
  const [submitting, setSubmitting] = useState(false);
  return (
    <form className="flex items-center gap-2" onSubmit={(e) => {
      e.preventDefault();
      setSubmitting(true);
      onSubmit(invoiceId, method, proof, setSubmitting);
    }}>
      <Select value={method} onChange={(e) => setMethod(e.target.value)} className="max-w-[160px]">
        <option value="online">Online</option>
        <option value="bank_transfer">Bank Transfer</option>
        <option value="cash">Cash</option>
      </Select>
      <Input value={proof} onChange={(e) => setProof(e.target.value)} placeholder="Transaction/Ref ID (optional)" />
      <Button type="submit" className="h-9 px-3" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit'}</Button>
    </form>
  );
};

export default TenantRentScreen;
