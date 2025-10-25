import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

// helper to render status pill consistently across components
const renderStatusPill = (status) => {
  const map = {
    available: 'bg-green-100 text-green-700',
    occupied: 'bg-red-100 text-red-700',
    maintenance: 'bg-yellow-100 text-yellow-800'
  };
  const cls = map[status] || 'bg-gray-100 text-gray-700';
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{(status || 'unknown').replace('_',' ')}</span>;
};

const PropertyCard = ({ property }) => {
  const localPhotos = (() => {
    try { return JSON.parse(localStorage.getItem(`propertyPhotos:${property._id}`) || 'null') || []; } catch { return []; }
  })();
  const photos = (property.photos && property.photos.length ? property.photos : localPhotos);
  const [hovered, setHovered] = useState(false);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!hovered || (photos?.length || 0) < 2) return;
    const interval = setInterval(() => {
      setIdx((i) => (i + 1) % photos.length);
    }, 1200);
    return () => clearInterval(interval);
  }, [hovered, photos]);

  useEffect(() => {
    if (!hovered) setIdx(0);
  }, [hovered]);

  const imgSrc = (photos && photos[idx]) || 'https://via.placeholder.com/600x300?text=Property';

  return (
    <div className="group rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div
        className="h-44 w-full bg-gray-100 overflow-hidden relative"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <img
          src={imgSrc}
          alt={property.address?.street || 'Property'}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {(photos && photos.length > 1) && (
          <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
            {photos.slice(0,5).map((_, i) => (
              <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === idx ? 'bg-white' : 'bg-white/60'}`} />
            ))}
          </div>
        )}
      </div>
      <div className="p-4 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-semibold text-gray-900">{property.address?.street}</h3>
          {renderStatusPill(property.status)}
        </div>
        <p className="text-sm text-gray-600">
          {property.unit ? `${property.unit}, ` : ''}
          {property.address?.city || ''}{property.address?.city ? ',' : ''} {property.address?.state || ''} {property.address?.zipCode || ''}
        </p>
        <div className="grid grid-cols-3 gap-2 text-sm">
          <div>
            <p className="text-gray-500">Type</p>
            <p className="font-medium text-gray-900">{property.type || property.propertyType || 'N/A'}</p>
          </div>
          <div>
            <p className="text-gray-500">Rent</p>
            <p className="font-medium text-gray-900">{property.rent ? `₹${property.rent}/mo` : 'N/A'}</p>
          </div>
          <div>
            <p className="text-gray-500">Size</p>
            <p className="font-medium text-gray-900">{property.size ? `${property.size} sqft` : 'N/A'}</p>
          </div>
        </div>
        <div className="pt-2 flex items-center justify-between">
          <Link to={`/owner/properties/${property._id}/edit`} className="inline-flex items-center justify-center rounded-md border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Edit
          </Link>
          <Link to={`/owner/properties/${property._id}`} className="inline-flex items-center justify-center rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

const PropertyListScreen = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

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
        setLoading(false);
      } catch (error) {
        setError(
          error?.response?.data?.message || 'Failed to load properties'
        );
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  const statusPill = (status) => {
    const map = {
      available: 'bg-green-100 text-green-700',
      occupied: 'bg-red-100 text-red-700',
      maintenance: 'bg-yellow-100 text-yellow-800'
    };
    const cls = map[status] || 'bg-gray-100 text-gray-700';
    return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{(status || 'unknown').replace('_',' ')}</span>;
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (properties || []).filter((p) => {
      const matchesQuery = !q || [p?.address?.street, p?.address?.city, p?.address?.state, p?.unit]
        .filter(Boolean)
        .some((s) => String(s).toLowerCase().includes(q));
      const matchesStatus = statusFilter === 'all' || (p?.status || 'unknown') === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [properties, query, statusFilter]);

  if (loading) return (
    <div className="space-y-4">
      <div className="h-7 w-48 bg-gray-200 rounded animate-pulse" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2 h-10 bg-gray-200 rounded animate-pulse" />
        <div className="h-10 bg-gray-200 rounded animate-pulse" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-64 rounded-xl border border-gray-200 bg-white p-4">
            <div className="h-full w-full bg-gray-100 rounded animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
  if (error) return <div className="rounded-md border border-red-200 bg-red-50 text-red-700 p-3">{error}</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">My Properties</h1>
        <Link to="/owner/properties/create" className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
          Add Property
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by address, city, state..."
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            <option value="all">All statuses</option>
            <option value="available">Available</option>
            <option value="occupied">Occupied</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-md border border-gray-200 bg-white p-6 text-center text-gray-600">
          <p className="font-medium">No properties found</p>
          <p className="text-sm">Try adjusting your search or add a new property.</p>
          <div className="mt-4">
            <Link to="/owner/properties/create" className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
              Add Property
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((property) => (
            <PropertyCard key={property._id} property={property} />
          ))}
        </div>
      )}
    </div>
  );
};

export default PropertyListScreen;