import React from 'react';
import { Eye, Menu, User } from 'lucide-react';
import type { UserProfileData } from '../lib/backend';
import type { AppView } from './Sidebar';

interface TopBarProps {
  activeView: AppView;
  profile: UserProfileData;
  largeText: boolean;
  sidebarOpen: boolean;
  onToggleLargeText: () => void;
  onOpenMenu: () => void;
  onOpenProfile: () => void;
}

const VIEW_TITLES: Record<AppView, string> = {
  dashboard: 'Dashboard',
  diagnosis: 'New Diagnosis',
  history: 'Diagnosis History',
  diseases: 'Disease Information',
  profile: 'Profile & Settings',
  admin: 'Admin Panel',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  profile,
  largeText,
  sidebarOpen,
  onToggleLargeText,
  onOpenMenu,
  onOpenProfile,
}) => {
  return (
    <header className="bg-white border-b border-[#DCE4DE] px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4 no-print">
      <div className="flex items-center gap-3 min-w-0">
        {!sidebarOpen && (
          <button
            type="button"
            onClick={onOpenMenu}
            className="p-2.5 rounded-xl border border-[#DCE4DE] text-[#14231B] hover:bg-[#F3F7F4] cursor-pointer"
            aria-label="Open menu"
            title="Open side panel"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <h2 className="text-lg sm:text-xl font-bold text-[#14231B] truncate">
          {VIEW_TITLES[activeView]}
        </h2>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleLargeText}
          className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            largeText
              ? 'bg-[#195E3B] text-white border-[#195E3B]'
              : 'bg-white text-[#23372C] border-[#CBD6CE] hover:bg-[#F3F7F4]'
          }`}
          aria-pressed={largeText}
          title="Toggle larger easy-to-read text"
        >
          <Eye className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">
            {largeText ? 'Large Text: On' : 'Larger Text'}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenProfile}
          className="inline-flex items-center gap-2.5 px-3 py-2 rounded-xl border border-[#DCE4DE] hover:bg-[#F3F7F4] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {profile.photoURL ? (
            <img
              src={profile.photoURL}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-full object-cover"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-[#EEF4EF] flex items-center justify-center text-[#195E3B]">
              <User className="w-4 h-4" />
            </div>
          )}
          <span className="text-sm font-semibold text-[#14231B] max-w-[160px] truncate">
            {profile.displayName}
          </span>
        </button>
      </div>
    </header>
  );
};
