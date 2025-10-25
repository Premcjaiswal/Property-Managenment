import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const PropertyEditScreen = () => {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    address: '',
    unit: '',
    city: '',
    state: '',
    zipCode: '',
    propertyType: '',
    rent: '',
    size: '',
    bedrooms: '',
    bathrooms: '',
    description: '',
    amenities: [],
    status: ''
  });
  
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const [photoPreviews, setPhotoPreviews] = useState([]);
  const [photoFiles, setPhotoFiles] = useState([]);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (!userInfo) {
          navigate('/login');
          return;
        }
        
        const { data } = await axios.get(`${API_BASE_URL}/api/properties/${id}`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`
          }
        });
        
        // Map backend data to form data
        setFormData({
          address: data.address?.street || '',
          unit: '',
          city: data.address?.city || '',
          state: data.address?.state || '',
          zipCode: data.address?.zipCode || '',
          propertyType: data.type || '',
          rent: data.rent || '',
          size: data.size || '',
          bedrooms: '',
          bathrooms: '',
          description: data.description || '',
          amenities: data.amenities || [],
          status: data.status || 'available'
        });
        
        setLoading(false);
      } catch (error) {
        setError(error?.response?.data?.message || 'Failed to load property details');
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleAmenityChange = (e) => {
    const { value, checked } = e.target;
    if (checked) {
      setFormData({
        ...formData,
        amenities: [...formData.amenities, value]
      });
    } else {
      setFormData({
        ...formData,
        amenities: formData.amenities.filter(amenity => amenity !== value)
      });
    }
  };

  const handlePhotosChange = (e) => {
    const files = Array.from(e.target.files || []);
    setPhotoFiles(files);
    const readAsDataURL = (file) => new Promise((resolve) => { const fr = new FileReader(); fr.onload = () => resolve(fr.result); fr.readAsDataURL(file); });
    Promise.all(files.map(readAsDataURL)).then((urls) => {
      const previews = urls.map((url, idx) => {
        const f = files[idx];
        return { id: `${f.name}-${f.size}-${f.lastModified}`, url };
      });
      setPhotoPreviews(previews);
      // Persist to localStorage so listings can show immediately
      try {
        if (id) {
          localStorage.setItem(`propertyPhotos:${id}`, JSON.stringify(previews.map(p => p.url)));
        }
      } catch (_) {}
    });
  };

  const removePhoto = (id) => {
    const remaining = photoPreviews.filter((p) => p.id !== id);
    setPhotoPreviews(remaining);
    // Keep files list in sync
    setPhotoFiles((prev) => prev.filter((f) => `${f.name}-${f.size}-${f.lastModified}` !== id));
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setError('');
    
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (!userInfo) {
        navigate('/login');
        return;
      }
      
      const allowedTypes = ['apartment', 'house', 'condo', 'commercial', 'land'];
      const normalizedTypeCandidate = (formData.propertyType || '').toString().trim().toLowerCase();
      const normalizedType = allowedTypes.includes(normalizedTypeCandidate) ? normalizedTypeCandidate : 'apartment';

      const payload = {
        address: {
          street: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          country: 'India'
        },
        photos: [],
        rent: Number(formData.rent),
        size: Number(formData.size),
        unit: 'sqft',
        type: normalizedType,
        status: formData.status,
        description: formData.description,
        amenities: formData.amenities
      };

      await axios.put(`${API_BASE_URL}/api/properties/${id}`, payload, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        }
      });

      setUpdating(false);
      navigate('/owner/properties');
      
    } catch (error) {
      setError(error?.response?.data?.message || 'Failed to update property');
      setUpdating(false);
    }
  };

  if (loading) return <div>Loading property details...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div className="px-4 py-6 md:px-6">
      <div className="mb-4 flex items-center gap-3">
        <button 
          onClick={() => navigate('/owner/properties')}
          className="inline-flex items-center justify-center rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Go Back
        </button>
      </div>

      <h1 className="mb-4 text-2xl font-semibold text-gray-900">Edit Property</h1>

      <form onSubmit={submitHandler} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Street Address</label>
            <input className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500" type="text" name="address" value={formData.address} onChange={handleChange} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Unit/Apt # (Optional)</label>
            <input className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500" type="text" name="unit" value={formData.unit} onChange={handleChange} />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">City</label>
            <input className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500" type="text" name="city" value={formData.city} onChange={handleChange} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">State</label>
            <input className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500" type="text" name="state" value={formData.state} onChange={handleChange} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Zip Code</label>
            <input className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500" type="text" name="zipCode" value={formData.zipCode} onChange={handleChange} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Property Type</label>
            <select className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500" name="propertyType" value={formData.propertyType} onChange={handleChange} required>
              <option value="Apartment">Apartment</option>
              <option value="House">House</option>
              <option value="Condo">Condo</option>
              <option value="Townhouse">Townhouse</option>
              <option value="Duplex">Duplex</option>
              <option value="Studio">Studio</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Monthly Rent ($)</label>
            <input className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500" type="number" name="rent" value={formData.rent} onChange={handleChange} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Size (sq ft)</label>
            <input className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500" type="number" name="size" value={formData.size} onChange={handleChange} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Bedrooms</label>
            <input className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500" type="number" name="bedrooms" value={formData.bedrooms} onChange={handleChange} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Bathrooms</label>
            <input className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500" type="number" name="bathrooms" value={formData.bathrooms} onChange={handleChange} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Status</label>
            <select className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500" name="status" value={formData.status} onChange={handleChange} required>
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
            <textarea rows={3} name="description" value={formData.description} onChange={handleChange} className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>

        <div className="mt-6">
          <label className="mb-1 block text-sm font-medium text-gray-700">Amenities</label>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {['Parking', 'Laundry', 'Dishwasher', 'Air Conditioning', 'Heating', 'Pool', 'Gym', 'Elevator', 'Pets Allowed', 'Furnished'].map((amenity) => (
              <label key={amenity} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 hover:bg-gray-50">
                <input type="checkbox" value={amenity} onChange={handleAmenityChange} checked={formData.amenities.includes(amenity)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                <span className="text-sm text-gray-800">{amenity}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <label className="mb-1 block text-sm font-medium text-gray-700">Property Photos</label>
          {photoPreviews.length > 0 ? (
            <div className="mb-3 flex flex-wrap gap-3">
              {photoPreviews.map((p) => (
                <div key={p.id} className="relative">
                  <img src={p.url} alt="Property Preview" className="h-28 w-40 rounded border border-gray-200 object-cover" />
                  <button type="button" onClick={() => removePhoto(p.id)} className="absolute -right-2 -top-2 rounded-full bg-red-600 px-2 py-0.5 text-xs text-white">×</button>
                </div>
              ))}
            </div>
          ) : (
            <div className="mb-3 text-sm text-gray-500">No photos selected.</div>
          )}
          <input type="file" accept="image/*" multiple onChange={handlePhotosChange} className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm" />
          <p className="mt-1 text-xs text-gray-500">Photos are previewed locally. Saving to server can be added later.</p>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <button
            type="button"
            onClick={async () => {
              if (window.confirm('Are you sure you want to delete this property?')) {
                try {
                  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                  await axios.delete(`${API_BASE_URL}/api/properties/${id}`, {
                    headers: {
                      'Content-Type': 'application/json',
                      Authorization: `Bearer ${userInfo.token}`
                    }
                  });
                  navigate('/owner/properties');
                } catch (error) {
                  alert(error?.response?.data?.message || 'Failed to delete property');
                }
              }
            }}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Delete Property
          </button>
          <button type="submit" disabled={updating} className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60">
            {updating ? 'Updating...' : 'Update Property'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PropertyEditScreen;