import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Home, MapPin, Building2, Landmark, Hash, Ruler, BedDouble, ShowerHead, Type, IndianRupee } from 'lucide-react';
import Input from '../../components/ui/input';
import Label from '../../components/ui/label';
import Select from '../../components/ui/select';
import Button from '../../components/ui/button';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const PropertyCreateScreen = () => {
  const [formData, setFormData] = useState({
    address: '',
    unit: '',
    city: '',
    state: '',
    zipCode: '',
    propertyType: 'Apartment',
    rent: '',
    size: '',
    bedrooms: '',
    bathrooms: '',
    description: '',
    amenities: []
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [photoPreviews, setPhotoPreviews] = useState([]);
  const [photoFiles, setPhotoFiles] = useState([]);
  const navigate = useNavigate();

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
    
    // Create preview URLs for selected images
    const readAsDataURL = (file) => new Promise((resolve) => { 
      const fr = new FileReader(); 
      fr.onload = () => resolve(fr.result); 
      fr.readAsDataURL(file); 
    });
    
    Promise.all(files.map(readAsDataURL)).then((urls) => {
      const previews = urls.map((url, idx) => {
        const f = files[idx];
        return { id: `${f.name}-${f.size}-${f.lastModified}`, url };
      });
      setPhotoPreviews(previews);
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
    setLoading(true);
    setError('');
    
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (!userInfo) {
        setError('Please login to create a property');
        navigate('/login');
        return;
      }

      // Validate required fields
      if (!formData.address || !formData.city || !formData.state || !formData.zipCode) {
        setError('Please fill in all required address fields');
        setLoading(false);
        return;
      }

      if (!formData.rent || Number(formData.rent) <= 0) {
        setError('Please enter a valid rent amount');
        setLoading(false);
        return;
      }

      if (!formData.size || Number(formData.size) <= 0) {
        setError('Please enter a valid property size');
        setLoading(false);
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
        photos: photoPreviews.map(p => p.url), // Store base64 images
        rent: Number(formData.rent),
        size: Number(formData.size),
        unit: 'sqft',
        type: normalizedType,
        description: formData.description || '',
        amenities: formData.amenities || []
      };

      console.log('Sending property data:', payload);

      const { data } = await axios.post(`${API_BASE_URL}/api/properties`, payload, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        }
      });

      console.log('Property created successfully:', data);

      // Store photos in localStorage for immediate display
      if (photoPreviews.length > 0 && data._id) {
        try {
          localStorage.setItem(`propertyPhotos:${data._id}`, JSON.stringify(photoPreviews.map(p => p.url)));
        } catch (err) {
          console.warn('Failed to store photos in localStorage:', err);
        }
      }

      setLoading(false);
      navigate('/owner/properties');
      
    } catch (error) {
      console.error('Property creation error:', error);
      console.error('Error response:', error?.response);
      
      let errorMessage = 'Failed to create property';
      
      if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        if (error.message.includes('Network Error')) {
          errorMessage = 'Unable to connect to server. Please make sure the backend is running on port 5000.';
        } else {
          errorMessage = error.message;
        }
      }
      
      setError(errorMessage);
      setLoading(false);
    }
  };

  return (
    <div className="px-4 py-6 md:px-6">
      <div className="mb-4 flex items-center gap-3">
        <Button variant="outline" onClick={() => navigate('/owner/properties')}>Go Back</Button>
      </div>

      <div className="mb-4">
        <h1 className="text-2xl font-semibold text-gray-900">Add New Property</h1>
        <p className="text-sm text-gray-600">Fill in the details below to create a property.</p>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-red-700">
          {error}
        </div>
      )}

      <motion.form
        onSubmit={submitHandler}
        initial={{ opacity: 0, y: 8, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="rounded-2xl border border-gray-200 bg-white p-6 shadow-md"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-1">
            <Label>Street Address</Label>
            <div className="relative">
              <Input name="address" value={formData.address} onChange={handleChange} placeholder="Enter street address" required className="pl-9" />
              <Home className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </div>
          <div className="md:col-span-1">
            <Label>Unit/Apt # (Optional)</Label>
            <Input name="unit" value={formData.unit} onChange={handleChange} placeholder="Unit/Apt #" />
          </div>

          <div>
            <Label>City</Label>
            <div className="relative">
              <Input name="city" value={formData.city} onChange={handleChange} placeholder="Enter city" required className="pl-9" />
              <Building2 className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </div>
          <div>
            <Label>State</Label>
            <div className="relative">
              <Input name="state" value={formData.state} onChange={handleChange} placeholder="Enter state" required className="pl-9" />
              <Landmark className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </div>
          <div>
            <Label>Zip Code</Label>
            <div className="relative">
              <Input name="zipCode" value={formData.zipCode} onChange={handleChange} placeholder="Enter zip code" required className="pl-9" />
              <Hash className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </div>
          <div>
            <Label>Property Type</Label>
            <div className="relative">
              <Select name="propertyType" value={formData.propertyType} onChange={handleChange} required>
                <option value="Apartment">Apartment</option>
                <option value="House">House</option>
                <option value="Condo">Condo</option>
              </Select>
              <Type className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </div>
          <div>
            <Label>Monthly Rent (₹)</Label>
            <div className="relative">
              <Input type="number" name="rent" value={formData.rent} onChange={handleChange} placeholder="Enter monthly rent" required className="pl-9" />
              <IndianRupee className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </div>
          <div>
            <Label>Size (sq ft)</Label>
            <div className="relative">
              <Input type="number" name="size" value={formData.size} onChange={handleChange} placeholder="Enter size in sq ft" required className="pl-9" />
              <Ruler className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </div>
          <div>
            <Label>Bedrooms</Label>
            <div className="relative">
              <Input type="number" name="bedrooms" value={formData.bedrooms} onChange={handleChange} placeholder="Number of bedrooms" required className="pl-9" />
              <BedDouble className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </div>
          <div>
            <Label>Bathrooms</Label>
            <div className="relative">
              <Input type="number" name="bathrooms" value={formData.bathrooms} onChange={handleChange} placeholder="Number of bathrooms" required className="pl-9" />
              <ShowerHead className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </div>

          <div className="md:col-span-2">
            <Label>Description</Label>
            <textarea
              rows={4}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter property description"
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="mt-6">
          <Label>Amenities</Label>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {['Parking', 'Laundry', 'Dishwasher', 'Air Conditioning', 'Heating', 'Pool', 'Gym', 'Elevator', 'Pets Allowed', 'Furnished'].map((amenity) => (
              <label key={amenity} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 hover:bg-gray-50">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  value={amenity}
                  onChange={handleAmenityChange}
                  checked={formData.amenities.includes(amenity)}
                />
                <span className="text-sm text-gray-800">{amenity}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <Label>Upload Photos</Label>
          {photoPreviews.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-3">
              {photoPreviews.map((p) => (
                <div key={p.id} className="relative">
                  <img src={p.url} alt="Property Preview" className="h-28 w-40 rounded border border-gray-200 object-cover" />
                  <button 
                    type="button" 
                    onClick={() => removePhoto(p.id)} 
                    className="absolute -right-2 -top-2 rounded-full bg-red-600 px-2 py-0.5 text-xs text-white hover:bg-red-700"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
          <input 
            type="file" 
            accept="image/*" 
            multiple 
            onChange={handlePhotosChange} 
            className="mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-blue-700 hover:file:bg-blue-100" 
          />
          <p className="mt-1 text-xs text-gray-500">Select one or multiple images for your property. Images are stored locally for preview.</p>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <Button type="button" variant="outline" onClick={() => navigate('/owner/properties')}>Cancel</Button>
          <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Property'}
            </Button>
          </motion.div>
        </div>
      </motion.form>
    </div>
  );
};

export default PropertyCreateScreen;