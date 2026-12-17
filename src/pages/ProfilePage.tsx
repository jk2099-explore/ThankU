import React, { useState } from 'react';
import { Check, Lock, RotateCcw, Shield, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDate, formatINR } from '../utils/format';

export const ProfilePage: React.FC = () => {
  const {
    state,
    totalGiven,
    totalReceived,
    myRequests,
    updateProfile,
    resetDemoData,
  } = useApp();

  const user = state.currentUser;

  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user.displayName);
  const [fullName, setFullName] = useState(user.fullName);
  const [city, setCity] = useState(user.city);
  const [bio, setBio] = useState(user.bio);
  const [savedNotice, setSavedNotice] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      displayName: displayName.trim() || user.displayName,
      fullName: fullName.trim() || user.fullName,
      city: city.trim() || user.city,
      bio: bio.trim(),
    });
    setEditing(false);
    setSavedNotice('Profile updated.');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  const handleReset = () => {
    resetDemoData();
    setSavedNotice('Demo data restored to initial state.');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Profile</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your public profile, private account details, and privacy defaults.
          </p>
        </div>
        {savedNotice && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Check className="h-3.5 w-3.5" />
            {savedNotice}
          </span>
        )}
      </div>

      {/* Header Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-slate-900 text-lg font-bold text-white">
              {user.initials}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{user.displayName}</h2>
              <p className="text-xs text-slate-500">
                {user.city} · Member since {formatDate(user.memberSince)}
              </p>
              <p className="mt-1.5 text-sm text-slate-600">{user.bio}</p>
            </div>
          </div>
          <button
            onClick={() => setEditing((v) => !v)}
            className="self-start rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {editing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>

        {/* Metrics */}
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-xs text-slate-500">Total given</div>
            <div className="mt-1 text-sm font-bold text-slate-900">
              {formatINR(totalGiven)}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-xs text-slate-500">Total received</div>
            <div className="mt-1 text-sm font-bold text-slate-900">
              {formatINR(totalReceived)}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-xs text-slate-500">Gratitude shared</div>
            <div className="mt-1 text-sm font-bold text-slate-900">
              {user.gratitudeShared}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-xs text-slate-500">Gratitude received</div>
            <div className="mt-1 text-sm font-bold text-slate-900">
              {user.gratitudeReceived}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-xs text-slate-500">Requests</div>
            <div className="mt-1 text-sm font-bold text-slate-900">
              {myRequests.length}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="text-xs text-slate-500">Contributions</div>
            <div className="mt-1 text-sm font-bold text-slate-900">
              {state.contributionsMade.length}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Form */}
      {editing && (
        <form
          onSubmit={handleSaveProfile}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
        >
          <h3 className="text-base font-semibold text-slate-900">Edit Basic Information</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Display Name (Public)
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Full Name (Private Account Info)
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                City
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Biography
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Save Changes
          </button>
        </form>
      )}

      {/* Public vs Private Information */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-3 flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Public Profile Information
            </h3>
          </div>
          <p className="mb-3 text-xs text-slate-500">
            Visible to other users only when you publish or contribute publicly.
          </p>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Display Name</span>
              <span className="font-medium text-slate-900">{user.displayName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">City Visibility</span>
              <span className="font-medium text-slate-900">
                {user.showCityPublicly ? user.city : 'Hidden'}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-3 flex items-center gap-2">
            <Lock className="h-4 w-4 text-slate-700" />
            <h3 className="text-sm font-semibold text-slate-900">
              Private Account Information
            </h3>
          </div>
          <p className="mb-3 text-xs text-slate-500">
            Never exposed on public request pages or anonymous activities.
          </p>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Full Name</span>
              <span className="font-medium text-slate-900">{user.fullName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Mobile Number</span>
              <span className="font-mono font-medium text-slate-900">
                +91 {user.mobile}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Privacy Settings */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center gap-2">
          <Shield className="h-4 w-4 text-slate-800" />
          <h3 className="text-base font-semibold text-slate-900">Privacy Settings</h3>
        </div>
        <div className="space-y-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <div className="text-sm font-medium text-slate-900">
                Default contribution visibility
              </div>
              <div className="text-xs text-slate-500">
                Choose whether contributions default to public or anonymous.
              </div>
            </div>
            <select
              value={user.defaultAnonymity}
              onChange={(e) =>
                updateProfile({
                  defaultAnonymity: e.target.value as 'public' | 'anonymous',
                })
              }
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
            >
              <option value="public">Show my name & profile</option>
              <option value="anonymous">Contribute anonymously</option>
            </select>
          </div>

          <label className="flex cursor-pointer items-center justify-between border-t border-slate-100 pt-4">
            <div>
              <div className="text-sm font-medium text-slate-900">
                Show city on public profile
              </div>
              <div className="text-xs text-slate-500">
                When disabled, your city is hidden from public profile views.
              </div>
            </div>
            <input
              type="checkbox"
              checked={user.showCityPublicly}
              onChange={(e) => updateProfile({ showCityPublicly: e.target.checked })}
              className="h-4 w-4 accent-slate-900"
            />
          </label>
        </div>
      </div>

      {/* Reset Demo Data */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Reset Demo Data</h3>
          <p className="text-xs text-slate-500">
            Restore initial sample requests, contributions, and profile metrics in localStorage.
          </p>
        </div>
        <button
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          RESET DEMO DATA
        </button>
      </div>
    </div>
  );
};
