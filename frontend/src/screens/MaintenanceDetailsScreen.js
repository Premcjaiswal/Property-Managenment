import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, Badge, Button } from 'react-bootstrap';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const MaintenanceDetailsScreen = () => {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo) { window.location.href = '/login'; return; }
        setIsOwner(userInfo.role === 'owner');
        const { data } = await axios.get(`${API_BASE_URL}/api/maintenance/${id}`, {
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` }
        });
        setItem(data);
        setLoading(false);
      } catch (e) {
        setError(e?.response?.data?.message || 'Failed to load maintenance request');
        setLoading(false);
      }
    })();
  }, [id]);

  const stepStatus = async (next) => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      await axios.put(`${API_BASE_URL}/api/maintenance/${id}`, { status: next }, {
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` }
      });
      // re-fetch latest after update
      const { data } = await axios.get(`${API_BASE_URL}/api/maintenance/${id}`, {
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` }
      });
      setItem(data);
    } catch (e) {
      alert(e?.response?.data?.message || 'Failed to update status');
    }
  };

  const statusBadge = (status) => {
    const map = { open: 'warning', pending: 'warning', in_progress: 'primary', closed: 'success', completed: 'success' };
    const labelMap = { open: 'Pending', pending: 'Pending', in_progress: 'Working', closed: 'Resolved', completed: 'Resolved' };
    return <Badge bg={map[status] || 'secondary'}>{labelMap[status] || 'Unknown'}</Badge>;
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <>
      <h1 className="my-4">Maintenance Details</h1>
      <Card>
        <Card.Body>
          <p className="mb-1"><strong>Property:</strong> {item.property?.address?.street}</p>
          <p className="mb-1"><strong>Tenant:</strong> {item.tenant?.name || item.tenant?.email}</p>
          <p className="mb-1"><strong>Title:</strong> {item.title}</p>
          <p className="mb-1"><strong>Description:</strong> {item.description}</p>
          <p className="mb-1"><strong>Category:</strong> {item.category}</p>
          <p className="mb-1"><strong>Priority:</strong> {item.priority}</p>
          <p className="mb-1"><strong>Status:</strong> {statusBadge(item.status)}</p>
          <p className="mb-1"><strong>Created:</strong> {item.createdAt ? new Date(item.createdAt).toLocaleString() : '-'}</p>

          {isOwner && (
            <div className="d-flex gap-2 mt-3">
              <Button variant="outline-primary" onClick={() => stepStatus('in_progress')}>Mark Working</Button>
              <Button variant="success" onClick={() => stepStatus('closed')}>Resolve</Button>
            </div>
          )}
        </Card.Body>
      </Card>
    </>
  );
};

export default MaintenanceDetailsScreen;
