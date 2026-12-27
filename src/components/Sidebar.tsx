import React from 'react';
import {
  BookOpen,
  History,
  Home,
  LogOut,
  Search,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { APP_BRANDING } from '../config/branding';
import { BrandMark } from './BrandMark';

export type AppView =
  | 'dashboard'
  | 'diagnosis'
  | 'history'
  | 'diseases'
  | 'profile'
  | 'admin';

interface SidebarProps {
  activeView: AppView;
  isAdmin: boolean;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const BASE_NAV_ITEMS: {
  id: AppView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'diagnosis', label: 'Diagnosis', icon: Search },
  { id: 'history', label: 'History', icon: History },
  { id: 'diseases', label: 'Disease Info', icon: BookOpen },
  { id: 'profile', label: 'Profile', icon: User },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  isAdmin,
  onNavigate,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) => {
  const navItems = isAdmin
    ? [...BASE_NAV_ITEMS, { id: 'admin' as AppView, label: 'Admin Panel', icon: ShieldCheck }]
    : BASE_NAV_ITEMS;

  const handleSelect = (view: AppView) => {
    onNavigate(view);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/45 z-40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#133F29] text-white flex flex-col justify-between transition-transform duration-200 ease-out no-print ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Brand */}
          <div className="px-5 py-5 flex items-center justify-between border-b border-white/10">
            <button
              type="button"
              onClick={() => handleSelect('dashboard')}
              className="flex items-center gap-3 text-left cursor-pointer whitespace-nowrap shrink-0"
            >
              <BrandMark className="w-9 h-9" />
              <span className="text-xl font-bold tracking-tight font-display">
                {APP_BRANDING.appName}
              </span>
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Primary Navigation */}
          <nav className="px-3 py-5 space-y-1.5" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-base font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#2A6F4B] text-white font-semibold'
                      : 'text-[#D6E6DC] hover:bg-white/10 hover:text-white'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Logout */}
        <div className="p-3 border-t border-white/10">
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-base font-medium text-[#D6E6DC] hover:bg-white/10 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};
