import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, Badge } from 'react-bootstrap';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const TenantDetailsScreen = () => {
  const { id } = useParams();
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo) { window.location.href = '/login'; return; }
        const { data } = await axios.get(`${API_BASE_URL}/api/tenants/${id}`, {
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` }
        });
        setTenant(data);
        setLoading(false);
      } catch (e) {
        setError(e?.response?.data?.message || 'Failed to load tenant');
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <>
      <h1 className="my-4">Tenant Details</h1>
      <Card className="mb-4">
        <Card.Body>
          <p className="mb-1"><strong>Name:</strong> {tenant.user?.name}</p>
          <p className="mb-1"><strong>Email:</strong> {tenant.user?.email}</p>
          <p className="mb-1"><strong>Phone:</strong> {tenant.user?.phone}</p>
          <p className="mb-1"><strong>ID Proof:</strong> {tenant.user?.idProof} ({tenant.user?.idProofNumber})</p>
          <p className="mb-1"><strong>Property:</strong> {tenant.property?.address?.street}</p>
          <p className="mb-1"><strong>Lease:</strong> From {tenant.moveInDate ? new Date(tenant.moveInDate).toLocaleDateString() : '-'} to {tenant.moveOutDate ? new Date(tenant.moveOutDate).toLocaleDateString() : '-'}</p>
          <p className="mb-1"><strong>Status:</strong> {tenant.active ? <Badge bg="success">Active</Badge> : <Badge bg="secondary">Inactive</Badge>}</p>
        </Card.Body>
      </Card>
    </>
  );
};

export default TenantDetailsScreen;
