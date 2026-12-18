import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Heart,
  PlusCircle,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../types';
import { formatINR } from '../utils/format';
import { RequestCard } from '../components/RequestCard';
import { DisclosureBanner } from '../components/DisclosureBanner';

export const HomePage: React.FC = () => {
  const { state, totalGiven, totalReceived, myRequests } = useApp();
  const navigate = useNavigate();

  const featuredRequests = state.requests.filter((r) => r.featured).slice(0, 3);
  const recentRequests = [...state.requests]
    .sort((a, b) => b.datePublished.localeCompare(a.datePublished))
    .slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Greeting + Primary Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Welcome back, {state.currentUser.displayName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Give freely. Live fully. Explore community support or create a request.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/create"
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
          >
            <PlusCircle className="h-4 w-4" />
            Create a Request
          </Link>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            <Compass className="h-4 w-4" />
            Explore Requests
          </Link>
        </div>
      </div>

      {/* Two Prominent Financial Summary Cards */}
      <section className="grid gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => navigate('/activity?tab=contributions')}
          className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-6 text-left transition-all hover:border-slate-300 hover:bg-slate-50/70 active:scale-[0.99]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Given
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {formatINR(totalGiven)}
          </div>
          <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
            <span>
              {state.contributionsMade.length}{' '}
              {state.contributionsMade.length === 1
                ? 'voluntary contribution made'
                : 'voluntary contributions made'}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-slate-700 group-hover:text-slate-900">
              View details
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate('/activity?tab=received')}
          className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-6 text-left transition-all hover:border-slate-300 hover:bg-slate-50/70 active:scale-[0.99]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Received
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {formatINR(totalReceived)}
          </div>
          <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
            <span>
              Across {myRequests.length}{' '}
              {myRequests.length === 1 ? 'request created' : 'requests created'}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-slate-700 group-hover:text-slate-900">
              View details
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </button>
      </section>

      {/* Two Smaller Gratitude Indicators */}
      <section className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Heart className="h-4 w-4 text-emerald-600" />
            <span className="text-sm font-medium text-slate-700">Gratitude shared</span>
          </div>
          <span className="text-sm font-bold text-slate-900">
            {state.currentUser.gratitudeShared} acknowledgements
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-slate-600" />
            <span className="text-sm font-medium text-slate-700">Gratitude received</span>
          </div>
          <span className="text-sm font-bold text-slate-900">
            {state.currentUser.gratitudeReceived} acknowledgements
          </span>
        </div>
      </section>

      {/* Browse by Category */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Browse by Category</h2>
          <Link to="/explore" className="text-xs font-semibold text-slate-600 hover:text-slate-900">
            View all
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <Link
              key={category}
              to={`/explore?category=${encodeURIComponent(category)}`}
              className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-900 hover:text-slate-900"
            >
              {category}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Requests */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Featured Requests</h2>
          <Link to="/explore" className="text-xs font-semibold text-slate-600 hover:text-slate-900">
            Explore all
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {featuredRequests.map((req) => (
            <RequestCard key={req.id} request={req} />
          ))}
        </div>
      </section>

      {/* Recently Published Requests */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Recently Published</h2>
          <Link to="/explore" className="text-xs font-semibold text-slate-600 hover:text-slate-900">
            See more
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {recentRequests.map((req) => (
            <RequestCard key={req.id} request={req} />
          ))}
        </div>
      </section>

      <DisclosureBanner compact />
    </div>
  );
};
