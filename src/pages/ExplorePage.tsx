import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, Category, SupportPreferenceType } from '../types';
import { getProgressPercent } from '../utils/format';
import { RequestCard } from '../components/RequestCard';

type AmountFilter =
  | 'all'
  | 'below_1k'
  | '1k_5k'
  | '5k_10k'
  | '10k_50k'
  | '50k_100k'
  | 'above_100k'
  | 'custom';

type ProgressFilter =
  | 'all'
  | 'new'
  | 'lt_25'
  | '25_50'
  | '50_75'
  | 'gt_75'
  | 'fulfilled';

type SortOption =
  | 'recent'
  | 'oldest'
  | 'highest_amount'
  | 'lowest_amount'
  | 'most_funded'
  | 'least_funded';

export const ExplorePage: React.FC = () => {
  const { state } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') as Category | null;
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialCategory && CATEGORIES.includes(initialCategory) ? initialCategory : 'all'
  );
  const [amountFilter, setAmountFilter] = useState<AmountFilter>('all');
  const [customMin, setCustomMin] = useState('');
  const [customMax, setCustomMax] = useState('');
  const [progressFilter, setProgressFilter] = useState<ProgressFilter>('all');
  const [preferenceFilter, setPreferenceFilter] = useState<'all' | SupportPreferenceType>('all');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [showFilters, setShowFilters] = useState(false);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setAmountFilter('all');
    setCustomMin('');
    setCustomMax('');
    setProgressFilter('all');
    setPreferenceFilter('all');
    setSortBy('recent');
    setSearchParams({});
  };

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = state.requests.filter((req) => {
      if (q) {
        const publicRequester = req.isAnonymous ? 'anonymous' : req.requesterName.toLowerCase();
        const matches =
          req.title.toLowerCase().includes(q) ||
          req.shortDescription.toLowerCase().includes(q) ||
          req.category.toLowerCase().includes(q) ||
          req.city.toLowerCase().includes(q) ||
          publicRequester.includes(q);
        if (!matches) return false;
      }

      if (selectedCategory !== 'all' && req.category !== selectedCategory) {
        return false;
      }

      const amt = req.amountRequired;
      if (amountFilter === 'below_1k' && amt >= 1000) return false;
      if (amountFilter === '1k_5k' && (amt < 1000 || amt > 5000)) return false;
      if (amountFilter === '5k_10k' && (amt < 5000 || amt > 10000)) return false;
      if (amountFilter === '10k_50k' && (amt < 10000 || amt > 50000)) return false;
      if (amountFilter === '50k_100k' && (amt < 50000 || amt > 100000)) return false;
      if (amountFilter === 'above_100k' && amt <= 100000) return false;
      if (amountFilter === 'custom') {
        const min = customMin ? Number(customMin) : 0;
        const max = customMax ? Number(customMax) : Infinity;
        if (amt < min || amt > max) return false;
      }

      const pct = getProgressPercent(req.amountReceived, req.amountRequired);
      if (progressFilter === 'new' && req.amountReceived > 0) return false;
      if (progressFilter === 'lt_25' && pct >= 25) return false;
      if (progressFilter === '25_50' && (pct < 25 || pct > 50)) return false;
      if (progressFilter === '50_75' && (pct < 50 || pct > 75)) return false;
      if (progressFilter === 'gt_75' && (pct <= 75 || pct >= 100)) return false;
      if (progressFilter === 'fulfilled' && pct < 100) return false;

      if (preferenceFilter !== 'all' && req.returnTerms.preferenceType !== preferenceFilter) {
        return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'recent') return b.datePublished.localeCompare(a.datePublished);
      if (sortBy === 'oldest') return a.datePublished.localeCompare(b.datePublished);
      if (sortBy === 'highest_amount') return b.amountRequired - a.amountRequired;
      if (sortBy === 'lowest_amount') return a.amountRequired - b.amountRequired;
      if (sortBy === 'most_funded') {
        return (
          getProgressPercent(b.amountReceived, b.amountRequired) -
          getProgressPercent(a.amountReceived, a.amountRequired)
        );
      }
      if (sortBy === 'least_funded') {
        return (
          getProgressPercent(a.amountReceived, a.amountRequired) -
          getProgressPercent(b.amountReceived, b.amountRequired)
        );
      }
      return 0;
    });
  }, [
    state.requests,
    searchQuery,
    selectedCategory,
    amountFilter,
    customMin,
    customMax,
    progressFilter,
    preferenceFilter,
    sortBy,
  ]);

  const hasActiveFilters =
    searchQuery !== '' ||
    selectedCategory !== 'all' ||
    amountFilter !== 'all' ||
    progressFilter !== 'all' ||
    preferenceFilter !== 'all';

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Explore Requests</h1>
          <p className="mt-1 text-sm text-slate-500">
            Discover individual and group requests across the community.
          </p>
        </div>
        <div className="text-xs font-medium text-slate-500">
          Showing {filteredRequests.length} of {state.requests.length} requests
        </div>
      </div>

      {/* Search + Sort + Filter Toggle */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, category, city, or requester..."
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort requests"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-slate-900 focus:outline-none"
            >
              <option value="recent">Recently published</option>
              <option value="oldest">Oldest requests</option>
              <option value="highest_amount">Highest amount requested</option>
              <option value="lowest_amount">Lowest amount requested</option>
              <option value="most_funded">Most funded</option>
              <option value="least_funded">Least funded</option>
            </select>

            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                showFilters
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </button>
          </div>
        </div>

        {/* Category Quick Pills */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              selectedCategory === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Amount Requested
              </label>
              <select
                value={amountFilter}
                onChange={(e) => setAmountFilter(e.target.value as AmountFilter)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              >
                <option value="all">Any amount</option>
                <option value="below_1k">Below ₹1,000</option>
                <option value="1k_5k">₹1,000–₹5,000</option>
                <option value="5k_10k">₹5,000–₹10,000</option>
                <option value="10k_50k">₹10,000–₹50,000</option>
                <option value="50k_100k">₹50,000–₹1,00,000</option>
                <option value="above_100k">Above ₹1,00,000</option>
                <option value="custom">Custom range</option>
              </select>

              {amountFilter === 'custom' && (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={0}
                    placeholder="Min ₹"
                    value={customMin}
                    onChange={(e) => setCustomMin(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-slate-900 focus:outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder="Max ₹"
                    value={customMax}
                    onChange={(e) => setCustomMax(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-slate-900 focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Funding Progress
              </label>
              <select
                value={progressFilter}
                onChange={(e) => setProgressFilter(e.target.value as ProgressFilter)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              >
                <option value="all">All progress levels</option>
                <option value="new">Newly published (₹0 received)</option>
                <option value="lt_25">Less than 25% funded</option>
                <option value="25_50">25–50% funded</option>
                <option value="50_75">50–75% funded</option>
                <option value="gt_75">Above 75% funded</option>
                <option value="fulfilled">Fully funded</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Support Preference
              </label>
              <select
                value={preferenceFilter}
                onChange={(e) =>
                  setPreferenceFilter(e.target.value as 'all' | SupportPreferenceType)
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
              >
                <option value="all">All support preferences</option>
                <option value="NONE">No return promised</option>
                <option value="ORIGINAL_AMOUNT">Original amount commitment</option>
                <option value="ORIGINAL_PLUS_ADDITIONAL">
                  Original amount + additional
                </option>
              </select>
            </div>
          </div>
        )}

        {hasActiveFilters && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              <X className="h-3.5 w-3.5" />
              Clear all filters
            </button>
          </div>
        )}
      </div>

      {/* Results Grid */}
      {filteredRequests.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            No requests match your current search or filters.
          </p>
          <button
            onClick={clearFilters}
            className="mt-3 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredRequests.map((req) => (
            <RequestCard key={req.id} request={req} />
          ))}
        </div>
      )}
    </div>
  );
};
