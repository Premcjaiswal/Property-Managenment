import React, { useState, useEffect } from 'react';
import { Form, Row, Col } from 'react-bootstrap';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Lock, IdCard } from 'lucide-react';
import Input from '../components/ui/input';
import Label from '../components/ui/label';
import Select from '../components/ui/select';
import Button from '../components/ui/button';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

const RegisterScreen = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // Get query parameters
  const urlEmail = searchParams.get('email') || '';
  const urlRole = searchParams.get('role') || 'tenant';
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('tenant');
  const [idProof, setIdProof] = useState('Aadhar');
  const [idProofNumber, setIdProofNumber] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Pre-fill form with URL parameters
  useEffect(() => {
    if (urlEmail) {
      setEmail(decodeURIComponent(urlEmail));
    }
    if (urlRole && (urlRole === 'tenant' || urlRole === 'owner')) {
      setRole(urlRole);
    }
  }, [urlEmail, urlRole]);

  const submitHandler = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    if (!name || !email || !phone || !password || !idProofNumber) {
      setError('All fields are required');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const config = { headers: { 'Content-Type': 'application/json' } };
      const { data } = await axios.post(
        `${API_BASE_URL}/api/users`,
        { name, email, phone, password, role, idProof, idProofNumber },
        config
      );
      localStorage.setItem('userInfo', JSON.stringify(data));
      if (data.role === 'owner') navigate('/owner/dashboard');
      else if (data.role === 'tenant') navigate('/tenant/dashboard');
      else navigate('/');
    } catch (error) {
      const backendMessage = error?.response?.data?.message;
      const networkMessage = error?.message?.includes('Network Error') ? 'Unable to reach server' : undefined;
      setError(backendMessage || networkMessage || 'Registration failed. Please try again.');
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-gray-50">
      <div className="hidden lg:block bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
        <div className="h-full flex flex-col justify-between p-10">
          <div>
            <h1 className="text-3xl font-semibold">PropertyPro</h1>
            <p className="mt-2 text-blue-100">Manage properties, tenants, rent, and maintenance—all in one place.</p>
          </div>
          <div className="space-y-4">
            <div className="bg-white/10 rounded-lg p-4">
              <h3 className="font-medium">Why join?</h3>
              <ul className="mt-2 text-sm text-blue-100 list-disc list-inside space-y-1">
                <li>Easy tenant onboarding</li>
                <li>Automated rent tracking</li>
                <li>Simple maintenance workflow</li>
              </ul>
            </div>
            <p className="text-xs text-blue-100">Secure and encrypted. Your data stays yours.</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="w-full max-w-xl"
        >
          <h2 className="text-3xl font-semibold text-gray-900">Create Your Account</h2>
          <p className="mt-1 text-sm text-gray-600">Already have an account? <Link to="/login" className="text-blue-600 hover:underline">Login</Link></p>
          
          {urlEmail && (
            <div className="rounded-md border border-blue-200 bg-blue-50 text-blue-800 p-3 mt-4">
              <p className="text-sm font-medium">You've been invited to join as a {urlRole}!</p>
              <p className="text-xs mt-1">Complete the form below to create your account.</p>
            </div>
          )}
          
          {error && <div className="rounded-md border border-red-200 bg-red-50 text-red-700 p-3 mt-4">{error}</div>}

          <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-md">
            <Form onSubmit={submitHandler}>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-4" controlId="name">
                    <Label>Full Name</Label>
                    <div className="relative">
                      <Input type="text" placeholder="Enter full name" value={name} onChange={(e) => setName(e.target.value)} required className="pl-9" />
                      <User className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    </div>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-4" controlId="phone">
                    <Label>Phone Number</Label>
                    <div className="relative">
                      <Input type="tel" placeholder="Enter phone number" value={phone} onChange={(e) => setPhone(e.target.value)} required className="pl-9" />
                      <Phone className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    </div>
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-4" controlId="email">
                <Label>Email Address</Label>
                <div className="relative">
                  <Input 
                    type="email" 
                    placeholder="Enter email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    required 
                    className="pl-9" 
                    readOnly={!!urlEmail}
                    disabled={!!urlEmail}
                  />
                  <Mail className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                </div>
                {urlEmail && <p className="mt-1 text-xs text-gray-500">Email is pre-filled from invitation</p>}
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-4" controlId="password">
                    <Label>Password</Label>
                    <div className="relative">
                      <Input type="password" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} required className="pl-9" />
                      <Lock className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    </div>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-4" controlId="confirmPassword">
                    <Label>Confirm Password</Label>
                    <div className="relative">
                      <Input type="password" placeholder="Confirm password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="pl-9" />
                      <Lock className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    </div>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-4" controlId="idProof">
                    <Label>ID Proof Type</Label>
                    <div className="relative">
                      <Select value={idProof} onChange={(e) => setIdProof(e.target.value)}>
                        <option value="Aadhar">Aadhar Card</option>
                        <option value="PAN">PAN Card</option>
                        <option value="Passport">Passport</option>
                        <option value="Driving License">Driving License</option>
                      </Select>
                      <IdCard className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    </div>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-4" controlId="idProofNumber">
                    <Label>ID Proof Number</Label>
                    <Input type="text" placeholder="Enter ID proof number" value={idProofNumber} onChange={(e) => setIdProofNumber(e.target.value)} required />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-6" controlId="role">
                <Label>I am a</Label>
                <Select 
                  value={role} 
                  onChange={(e) => setRole(e.target.value)}
                  disabled={!!urlRole && urlRole !== ''}
                >
                  <option value="tenant">Tenant</option>
                  <option value="owner">Property Owner</option>
                </Select>
                {urlRole && <p className="mt-1 text-xs text-gray-500">Role is pre-selected from invitation</p>}
              </Form.Group>

              <Button type="submit" className="w-full">
                {loading ? 'Registering...' : 'Create Account'}
              </Button>
            </Form>
          </div>

          <p className="mt-6 text-xs text-gray-500">By signing up, you agree to our Terms and Privacy Policy.</p>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterScreen;