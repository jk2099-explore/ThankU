import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, EyeOff, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDate, formatINR } from '../utils/format';
import { ProfileActivitySection } from '../components/ProfileActivitySection';

export const PublicProfilePage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const { state, getPublicProfile, getUserTimeline } = useApp();

  if (!userId) return null;

  const isOwnProfile = userId === state.currentUser.id;
  const profile = getPublicProfile(userId);
  const timeline = profile ? getUserTimeline(userId, false) : [];

  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <EyeOff className="mx-auto mb-3 h-8 w-8 text-slate-400" />
          <h1 className="text-base font-semibold text-slate-900">
            Profile Unavailable
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            This user has chosen to keep their activity private or has no public profile.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>
        {isOwnProfile && (
          <Link
            to="/profile"
            className="text-xs font-semibold text-slate-700 underline hover:text-slate-900"
          >
            Open My Private Profile
          </Link>
        )}
      </div>

      {/* Identity Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-slate-900 text-lg font-bold text-white">
            {profile.initials}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{profile.displayName}</h1>
            <p className="text-xs text-slate-500">
              {profile.city ? `${profile.city} · ` : ''}
              Member since {formatDate(profile.memberSince)}
            </p>
            <p className="mt-1.5 text-sm text-slate-600">{profile.bio}</p>
          </div>
        </div>
      </div>

      {/* Monetary Contribution Metrics */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Gratitude Shown
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-bold text-slate-900">
            {formatINR(profile.gratitudeShown)}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Total public voluntary contributions made
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Gratitude Received
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-bold text-slate-900">
            {formatINR(profile.gratitudeReceived)}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Total support received across {profile.previousRequestsCount} public{' '}
            {profile.previousRequestsCount === 1 ? 'request' : 'requests'}
          </p>
        </div>
      </div>

      {/* GitHub-Style Heatmap & Chronological Timeline */}
      <ProfileActivitySection
        timeline={timeline}
        emptyMessage="No public requests or contributions to display for this user."
      />
    </div>
  );
};
