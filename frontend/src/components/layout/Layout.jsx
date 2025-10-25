import React from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout = ({ children }) => {
  const location = useLocation();
  const userInfo = typeof window !== 'undefined' && localStorage.getItem('userInfo')
    ? JSON.parse(localStorage.getItem('userInfo'))
    : null;
  const isAuthenticated = Boolean(userInfo?.token);
  
  // Public routes where sidebar should NOT be shown
  const publicRoutes = ['/', '/login', '/register'];
  const isPublicRoute = publicRoutes.includes(location.pathname) || location.pathname.startsWith('/register');
  
  // Show sidebar only if authenticated AND not on a public route
  const showSidebar = isAuthenticated && !isPublicRoute;

  return (
    <div className="min-h-screen bg-gray-50">
      {showSidebar && <Sidebar />}
      {showSidebar && <Navbar isAuthenticated={isAuthenticated} />}
      <div className={showSidebar ? "px-4 pt-4 pb-8 md:pl-72 md:pr-6" : "min-h-screen p-0"}>
        {children}
      </div>
    </div>
  );
};

export default Layout;



