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
  open: boolean;
  onClose: () => void;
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
  open,
  onClose,
}) => {
  const navItems = isAdmin
    ? [...BASE_NAV_ITEMS, { id: 'admin' as AppView, label: 'Admin Panel', icon: ShieldCheck }]
    : BASE_NAV_ITEMS;

  const handleSelect = (view: AppView) => {
    onNavigate(view);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      onClose();
    }
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/45 z-40 lg:hidden no-print"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-hidden={!open}
        className={`fixed inset-y-0 left-0 z-50 w-64 shrink-0 bg-[#133F29] text-white flex flex-col overflow-y-auto transition-transform duration-200 ease-out no-print ${
          open
            ? 'translate-x-0 lg:sticky lg:top-0 lg:h-screen'
            : '-translate-x-full pointer-events-none invisible'
        }`}
      >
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
            onClick={onClose}
            className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Close navigation menu"
            title="Close side panel"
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

          {/* Logout placed directly below navigation links */}
          <div className="pt-3 mt-3 border-t border-white/10">
            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-base font-medium text-[#D6E6DC] hover:bg-white/10 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-5 h-5 shrink-0" />
              <span>Logout</span>
            </button>
          </div>
        </nav>
      </aside>
    </>
  );
};
