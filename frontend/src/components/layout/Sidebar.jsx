import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Building2, Users, Wallet, Wrench, LayoutDashboard, User, LogOut } from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();
  const userInfo = typeof window !== 'undefined' && localStorage.getItem('userInfo')
    ? JSON.parse(localStorage.getItem('userInfo'))
    : null;
  const role = userInfo?.role;

  // Build nav items depending on role
  const ownerItems = [
    { label: 'Dashboard', icon: LayoutDashboard, to: '/owner/dashboard' },
    { label: 'Properties', icon: Building2, to: '/owner/properties' },
    { label: 'Tenants', icon: Users, to: '/owner/tenants' },
    { label: 'Payments', icon: Wallet, to: '/owner/rent' },
    { label: 'Maintenance', icon: Wrench, to: '/owner/maintenance' },
    { label: 'Profile', icon: User, to: '/profile' }
  ];

  const tenantItems = [
    { label: 'Dashboard', icon: LayoutDashboard, to: '/tenant/dashboard' },
    { label: 'Payments', icon: Wallet, to: '/tenant/rent' },
    { label: 'Maintenance', icon: Wrench, to: '/maintenance' },
    { label: 'Profile', icon: User, to: '/profile' }
  ];

  const navItems = role === 'owner' ? ownerItems : tenantItems;

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    window.location.href = '/login';
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 hidden md:flex md:flex-col">
      <div className="h-16 flex items-center px-6 border-b">
        <Link
          to={role === 'owner' ? '/owner/dashboard' : role === 'tenant' ? '/tenant/dashboard' : '/'}
          className="text-xl font-semibold tracking-tight"
        >
          PropertyPro
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map(({ label, icon: Icon, to }) => {
          const active = location.pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={
                'group flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ' +
                (active
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900')
              }
            >
              <Icon className={active ? 'h-5 w-5 text-blue-600' : 'h-5 w-5 text-gray-400 group-hover:text-gray-600'} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t">
        <button
          onClick={handleLogout}
          className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;




