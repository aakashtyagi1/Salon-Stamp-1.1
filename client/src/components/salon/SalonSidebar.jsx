import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  Gift,
  Printer,
  Settings,
  QrCode,
  LogOut,
  ExternalLink,
  Crown,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const SalonSidebar = () => {
  const { salon, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Client Directory', path: '/dashboard/customers', icon: Users },
    { name: 'Visits & Approvals', path: '/dashboard/visits', icon: CalendarCheck },
    { name: 'Custom Rewards', path: '/dashboard/rewards', icon: Gift },
    { name: 'Printable QR Poster', path: '/dashboard/qr-poster', icon: Printer },
    { name: 'Settings & Services', path: '/dashboard/settings', icon: Settings },
  ];

  const nameParam = salon?.name ? `?n=${encodeURIComponent(salon.name)}` : '';
  const scanUrl = salon?.slug ? `/s/${salon.slug}${nameParam}` : '/s/glamour-haven';

  return (
    <aside className="w-64 bg-[#0E0E12] border-r border-champagne-500/15 flex flex-col justify-between h-screen sticky top-0">
      {/* Brand & Salon Info */}
      <div>
        <div className="p-6 border-b border-white/5">
          <Link to="/" className="flex items-center gap-2.5 mb-4 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-champagne-400 to-blush-600 flex items-center justify-center p-0.5">
              <div className="w-full h-full bg-[#121217] rounded-[6px] flex items-center justify-center">
                <Crown className="w-4 h-4 text-champagne-400" />
              </div>
            </div>
            <span className="font-luxury text-lg font-bold text-white tracking-tight">
              Salon<span className="gold-gradient-text">Perks</span>
            </span>
          </Link>

          {/* Current Salon Card */}
          <div className="p-3 rounded-xl bg-charcoal-700/60 border border-champagne-500/20">
            <p className="text-xs text-champagne-400 font-semibold uppercase tracking-wider">
              Active Salon
            </p>
            <h4 className="font-luxury font-bold text-sm text-white truncate mt-0.5">
              {salon?.name || 'My Beauty Studio'}
            </h4>
            <p className="text-[11px] text-gray-400 truncate">
              {salon?.phone || user?.phone || 'Salon Owner'}
            </p>

            <Link
              to={scanUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 text-[11px] text-champagne-300 hover:text-champagne-200 flex items-center gap-1 font-medium"
            >
              <QrCode className="w-3 h-3 text-champagne-400" />
              <span>View Public QR Page</span>
              <ExternalLink className="w-2.5 h-2.5 ml-0.5" />
            </Link>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="p-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === '/dashboard'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-champagne-500/20 to-blush-500/10 text-champagne-300 border border-champagne-500/30 font-semibold'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User Footer */}
      <div className="p-4 border-t border-white/5">
        <div className="flex items-center justify-between">
          <div className="truncate pr-2">
            <p className="text-xs font-semibold text-white truncate">
              {user?.name || 'Salon Staff'}
            </p>
            <p className="text-[10px] text-gray-400 truncate">
              {user?.email || ''}
            </p>
          </div>
          <button
            onClick={handleLogout}
            title="Log Out"
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
