import React from 'react';
import { Link } from 'react-router-dom';

const FeatureCard = ({ icon, title, children }) => (
  <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 hover:shadow-md transition-shadow">
    <div className="text-4xl mb-3">{icon}</div>
    <h3 className="text-xl font-semibold mb-2 text-slate-800 dark:text-slate-100">{title}</h3>
    <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{children}</p>
  </div>
);

const HomeScreen = () => {
  return (
    <div className="min-h-[80vh] bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 gap-10 items-center mb-16">
          <div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4">
              Welcome to <span className="text-indigo-600">PropertyPro</span>
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-300 mb-6">
              The complete property management solution for owners and tenants. Simplify rent collection, maintenance requests, and property management.
            </p>
            <div className="flex gap-3">
              <Link to="/login" className="inline-flex items-center justify-center px-5 py-3 text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow hover:shadow-md transition-all">
                Sign In
              </Link>
              <Link to="/register" className="inline-flex items-center justify-center px-5 py-3 text-indigo-600 hover:text-white border border-indigo-600 hover:bg-indigo-600 rounded-lg transition-all">
                Register
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 bg-indigo-500/10 blur-2xl rounded-full" />
            <img
              src="https://via.placeholder.com/800x520?text=Property+Management"
              alt="Property Management"
              className="relative w-full rounded-2xl shadow-xl ring-1 ring-slate-200 dark:ring-slate-700"
            />
          </div>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-center text-slate-900 dark:text-white mb-8">Our Features</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <FeatureCard icon={<span>🏠</span>} title="Property Management">
            Easily manage all your properties in one place. Track occupancy, rent collection, and maintenance issues.
          </FeatureCard>
          <FeatureCard icon={<span>💵</span>} title="Rent Collection">
            Streamline rent collection with automated invoices, payment tracking, and financial reporting.
          </FeatureCard>
          <FeatureCard icon={<span>🛠️</span>} title="Maintenance Requests">
            Handle maintenance requests efficiently with our ticketing system. Track progress and communicate with tenants.
          </FeatureCard>
        </div>
      </div>
    </div>
  );
};

export default HomeScreen;