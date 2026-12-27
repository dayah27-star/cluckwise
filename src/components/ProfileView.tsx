import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Eye,
  LogOut,
  Pencil,
  Trash2,
  User,
} from 'lucide-react';
import type { UserProfileData } from '../lib/backend';

interface ProfileViewProps {
  profile: UserProfileData;
  totalDiagnoses: number;
  largeText: boolean;
  onToggleLargeText: () => void;
  onUpdateName: (newName: string) => Promise<void>;
  onDeleteAccount: () => Promise<void>;
  onLogout: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  totalDiagnoses,
  largeText,
  onToggleLargeText,
  onUpdateName,
  onDeleteAccount,
  onLogout,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.displayName);
  const [savingName, setSavingName] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [nameSaved, setNameSaved] = useState(false);

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleStartEdit = () => {
    setNameDraft(profile.displayName);
    setNameError(null);
    setNameSaved(false);
    setEditingName(true);
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameDraft.trim();
    if (!trimmed) {
      setNameError('Please enter your name.');
      return;
    }
    setSavingName(true);
    setNameError(null);
    try {
      await onUpdateName(trimmed);
      setEditingName(false);
      setNameSaved(true);
    } catch (err) {
      setNameError(err instanceof Error ? err.message : 'Could not update name.');
    } finally {
      setSavingName(false);
    }
  };

  const handleConfirmDeleteAccount = async () => {
    setDeletingAccount(true);
    setDeleteError(null);
    try {
      await onDeleteAccount();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setDeleteError(msg || 'Could not delete your account right now. Please try again.');
      setDeletingAccount(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white border border-[#DCE4DE] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            {profile.photoURL ? (
              <img
                src={profile.photoURL}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-cover border border-[#DCE4DE] shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#EAF3ED] text-[#195E3B] flex items-center justify-center shrink-0">
                <User className="w-8 h-8" />
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold text-[#14231B]">
                {profile.displayName}
              </h1>
              <p className="text-base text-[#4A5D52]">{profile.email}</p>
              <p className="text-sm font-semibold text-[#195E3B] mt-1 font-mono-num">
                {totalDiagnoses} saved {totalDiagnoses === 1 ? 'diagnosis' : 'diagnoses'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#CBD6CE] text-base font-semibold text-[#991B1B] hover:bg-[#FEF2F2] cursor-pointer whitespace-nowrap self-start sm:self-center"
          >
            <LogOut className="w-5 h-5" />
            <span>Log Out</span>
          </button>
        </div>

        {/* Edit Name Section */}
        <div className="pt-5 border-t border-[#E6ECE7]">
          {!editingName ? (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#14231B]">Your Display Name</h2>
                <p className="text-sm sm:text-base text-[#4A5D52]">
                  Shown on your dashboard greeting and records: <strong>{profile.displayName}</strong>
                </p>
                {nameSaved && (
                  <p className="text-sm font-semibold text-[#195E3B] mt-1 inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    <span>Name updated and saved.</span>
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={handleStartEdit}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#CBD6CE] text-base font-semibold text-[#14231B] hover:border-[#195E3B] hover:bg-[#F3F7F4] cursor-pointer whitespace-nowrap"
              >
                <Pencil className="w-4 h-4 text-[#195E3B]" />
                <span>Edit Name</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSaveName} className="space-y-3">
              <label
                htmlFor="profile-display-name"
                className="block text-base font-bold text-[#14231B]"
              >
                Enter Your Name
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  id="profile-display-name"
                  type="text"
                  maxLength={100}
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl border border-[#CBD6CE] text-base text-[#14231B] focus:outline-none focus:border-[#195E3B]"
                  placeholder="Enter your name"
                  autoFocus
                />
                <div className="flex items-center gap-2.5">
                  <button
                    type="submit"
                    disabled={savingName}
                    className="px-5 py-3 rounded-xl bg-[#195E3B] hover:bg-[#134A2E] text-white text-base font-semibold cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    {savingName ? 'Saving...' : 'Save Name'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingName(false);
                      setNameError(null);
                    }}
                    className="px-4 py-3 rounded-xl border border-[#CBD6CE] text-base font-semibold text-[#23372C] hover:bg-[#F3F7F4] cursor-pointer whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              </div>
              {nameError && (
                <p className="text-sm font-semibold text-[#991B1B]">{nameError}</p>
              )}
            </form>
          )}
        </div>
      </div>

      {/* Reading Comfort Settings */}
      <div className="bg-white border border-[#DCE4DE] rounded-2xl p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-bold text-[#14231B]">
          Reading Comfort Settings
        </h2>
        <p className="text-base text-[#4A5D52]">
          Make buttons and labels larger so symptom pictures and instructions are easier to read.
        </p>
        <button
          type="button"
          onClick={onToggleLargeText}
          className={`inline-flex items-center gap-3 px-6 py-3.5 rounded-xl border text-base font-semibold transition-colors cursor-pointer ${
            largeText
              ? 'bg-[#195E3B] text-white border-[#195E3B]'
              : 'bg-[#F3F7F4] text-[#14231B] border-[#CBD6CE] hover:bg-[#E4EDE7]'
          }`}
          aria-pressed={largeText}
        >
          <Eye className="w-5 h-5" />
          <span>
            {largeText ? 'Large Text Mode is ON (Click to Reset)' : 'Turn On Large Text Mode'}
          </span>
        </button>
      </div>

      {/* Delete Account Section */}
      <div className="bg-white border border-[#F5C6C6] rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-[#B91C1C] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-xl font-bold text-[#14231B]">Delete Account</h2>
            <p className="text-base text-[#4A5D52] mt-1">
              Permanently remove your CluckWise profile and all {totalDiagnoses} saved diagnosis {totalDiagnoses === 1 ? 'record' : 'records'}. This cannot be undone.
            </p>
          </div>
        </div>

        {deleteError && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm sm:text-base font-medium"
          >
            {deleteError}
          </div>
        )}

        {!confirmDeleteOpen ? (
          <button
            type="button"
            onClick={() => {
              setDeleteError(null);
              setConfirmDeleteOpen(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#DC2626] text-base font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
          >
            <Trash2 className="w-5 h-5" />
            <span>Delete My Account</span>
          </button>
        ) : (
          <div className="p-5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] space-y-4">
            <p className="text-base font-bold text-[#7F1D1D]">
              Are you sure you want to permanently delete your account ({profile.email})?
            </p>
            <p className="text-sm sm:text-base text-[#991B1B]">
              All of your saved chicken diagnosis history will be erased permanently.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleConfirmDeleteAccount}
                disabled={deletingAccount}
                className="px-6 py-3 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-base font-semibold cursor-pointer disabled:opacity-60"
              >
                {deletingAccount ? 'Deleting Account...' : 'Yes, Delete Permanently'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                disabled={deletingAccount}
                className="px-5 py-3 rounded-xl bg-white border border-[#CBD6CE] text-base font-semibold text-[#14231B] hover:bg-[#F3F7F4] cursor-pointer"
              >
                Keep My Account
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
