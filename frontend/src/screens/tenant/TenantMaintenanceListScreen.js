import React, { useEffect, useState } from 'react';
import { Card, Table, Badge } from 'react-bootstrap';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const TenantMaintenanceListScreen = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo) { window.location.href = '/login'; return; }
        const { data } = await axios.get(`${API_BASE_URL}/api/maintenance/tenant`, {
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` }
        });
        setItems(data || []);
        setLoading(false);
      } catch (e) {
        setError(e?.response?.data?.message || 'Failed to load maintenance');
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div>Loading requests...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!items.length) return <div className="text-center py-5">No maintenance requests</div>;

  const badge = (status) => {
    const map = { pending: 'warning', in_progress: 'primary', completed: 'success', open: 'warning', closed: 'success' };
    return <Badge bg={map[status] || 'secondary'}>{(status || 'open').replace('_',' ')}</Badge>;
  };

  return (
    <>
      <h1 className="my-4">My Maintenance Requests</h1>
      <Card>
        <Card.Body>
          <Table responsive hover>
            <thead>
              <tr>
                <th>Property</th>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {items.map(r => (
                <tr key={r._id}>
                  <td>{r.property?.address?.street}</td>
                  <td>{r.title}</td>
                  <td>{r.category}</td>
                  <td>{badge(r.status)}</td>
                  <td>{r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '-'}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </>
  );
};

export default TenantMaintenanceListScreen;
