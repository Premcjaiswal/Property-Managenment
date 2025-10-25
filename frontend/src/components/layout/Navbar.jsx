import React from 'react';
import { Bell, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = ({ isAuthenticated = false }) => {
  const userInfo = localStorage.getItem('userInfo') ? JSON.parse(localStorage.getItem('userInfo')) : null;
  const role = userInfo?.role;

  return (
    <div className="sticky top-0 z-30 h-16 w-full bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/50 border-b border-gray-200">
      <div className={isAuthenticated ? "flex h-full items-center justify-between px-4 md:pl-72 md:pr-6" : "flex h-full items-center justify-between px-4"}>
        {isAuthenticated ? (
          <>
            <div className="flex items-center gap-3 w-full">
              <div className="relative hidden sm:block max-w-md w-full">
                <input
                  type="text"
                  placeholder="Search..."
                  className="w-full rounded-md border border-gray-200 bg-white pl-10 pr-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="relative rounded-full p-2 hover:bg-gray-100 transition-colors">
                <Bell className="h-5 w-5 text-gray-600" />
                <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-blue-500"></span>
              </button>
              <Link to="/profile" className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1.5 hover:bg-gray-50 transition-colors">
                <div className="h-6 w-6 rounded-full bg-gradient-to-br from-blue-400 to-blue-600" />
                <span className="text-sm font-medium text-gray-700 hidden sm:block">{userInfo?.name || 'Profile'}</span>
              </Link>
            </div>
          </>
        ) : (
          <div className="w-full" />
        )}
      </div>
    </div>
  );
};

export default Navbar;


