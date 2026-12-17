import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  User,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES, Category } from '../types';
import { formatINR } from '../utils/format';

export const CreateRequestPage: React.FC = () => {
  const { state, createRequest } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [requestType, setRequestType] = useState<'individual' | 'group'>('individual');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category>('Education & Learning');
  const [amountRequired, setAmountRequired] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [detailedStory, setDetailedStory] = useState('');
  const [city, setCity] = useState(state.currentUser.city);
  const [isAnonymous, setIsAnonymous] = useState(false);

  // Group fields
  const [groupName, setGroupName] = useState('');
  const [memberCount, setMemberCount] = useState('2');
  const [groupDescription, setGroupDescription] = useState('');
  const [memberNamesRaw, setMemberNamesRaw] = useState('');
  const [consentToDisplayMembers, setConsentToDisplayMembers] = useState(true);

  const [error, setError] = useState('');

  const validateStep2 = () => {
    if (!title.trim() || title.trim().length < 5) {
      setError('Please enter a clear request title (at least 5 characters).');
      return false;
    }
    const amt = Number(amountRequired);
    if (!Number.isFinite(amt) || amt < 100) {
      setError('Please enter an amount required of at least ₹100.');
      return false;
    }
    if (!shortDescription.trim()) {
      setError('Please provide a short description of the purpose.');
      return false;
    }
    setError('');
    return true;
  };

  const validateStep3 = () => {
    if (requestType === 'group') {
      if (!groupName.trim()) {
        setError('Please enter a group name.');
        return false;
      }
      if (Number(memberCount) < 2) {
        setError('A group request requires at least 2 members.');
        return false;
      }
      if (!groupDescription.trim()) {
        setError('Please enter a short group description.');
        return false;
      }
    }
    setError('');
    return true;
  };

  const handleNext = () => {
    if (step === 2 && !validateStep2()) return;
    if (step === 3 && !validateStep3()) return;
    setStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4);
  };

  const handleSubmit = () => {
    const memberNames = memberNamesRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const created = createRequest({
      type: requestType,
      title,
      category,
      amountRequired: Math.floor(Number(amountRequired)),
      shortDescription,
      detailedStory: detailedStory.trim() || undefined,
      city,
      isAnonymous,
      groupInfo:
        requestType === 'group'
          ? {
              groupName: groupName.trim(),
              description: groupDescription.trim(),
              memberCount: Math.max(2, Number(memberCount) || 2),
              memberNames: memberNames.length > 0 ? memberNames : undefined,
              consentToDisplayMembers,
            }
          : undefined,
    });

    navigate(`/requests/${created.id}`);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Create a Support Request
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Share your need or aspiration without judgement or repayment obligations.
        </p>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { num: 1, label: 'Type' },
          { num: 2, label: 'Details' },
          { num: 3, label: 'Privacy' },
          { num: 4, label: 'Review' },
        ].map((s) => (
          <div
            key={s.num}
            className={`rounded-xl border px-3 py-2 text-center text-xs font-semibold ${
              step === s.num
                ? 'border-slate-900 bg-slate-900 text-white'
                : step > s.num
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-white text-slate-500'
            }`}
          >
            {s.num}. {s.label}
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              Step 1: Choose Request Type
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setRequestType('individual')}
                className={`flex flex-col items-start gap-2 rounded-2xl border p-5 text-left transition-colors ${
                  requestType === 'individual'
                    ? 'border-slate-900 bg-slate-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <User className="h-6 w-6 text-slate-800" />
                <div className="text-sm font-semibold text-slate-900">
                  Individual Request
                </div>
                <p className="text-xs text-slate-500">
                  For your own personal need, milestone, or aspiration.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setRequestType('group')}
                className={`flex flex-col items-start gap-2 rounded-2xl border p-5 text-left transition-colors ${
                  requestType === 'group'
                    ? 'border-slate-900 bg-slate-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <Users className="h-6 w-6 text-slate-800" />
                <div className="text-sm font-semibold text-slate-900">Group Request</div>
                <p className="text-xs text-slate-500">
                  For a shared initiative or group goal with a designated representative.
                </p>
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              Step 2: Request Details
            </h2>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Request Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Professional UX design certification fee"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Amount Requested (₹) *
                </label>
                <input
                  type="number"
                  min={100}
                  value={amountRequired}
                  onChange={(e) => setAmountRequired(e.target.value)}
                  placeholder="e.g. 25000"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Short Description *
              </label>
              <textarea
                rows={2}
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Briefly state what the support will be used for."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Detailed Story (Optional — never required)
              </label>
              <textarea
                rows={3}
                value={detailedStory}
                onChange={(e) => setDetailedStory(e.target.value)}
                placeholder="Share additional context only if you wish to."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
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
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h2 className="text-base font-semibold text-slate-900">
              Step 3: Identity & Privacy
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setIsAnonymous(false)}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left ${
                  !isAnonymous
                    ? 'border-slate-900 bg-slate-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <Eye className="mt-0.5 h-4 w-4 shrink-0 text-slate-700" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Publish using my profile
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Displayed as {state.currentUser.displayName}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setIsAnonymous(true)}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left ${
                  isAnonymous
                    ? 'border-slate-900 bg-slate-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-slate-700" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Publish anonymously
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Shown as Anonymous requester to other users
                  </p>
                </div>
              </button>
            </div>

            {requestType === 'group' && (
              <div className="space-y-4 border-t border-slate-100 pt-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  Group Details & Representative
                </h3>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Group Name *
                    </label>
                    <input
                      type="text"
                      value={groupName}
                      onChange={(e) => setGroupName(e.target.value)}
                      placeholder="e.g. Campus Community Kitchen"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Number of Members *
                    </label>
                    <input
                      type="number"
                      min={2}
                      value={memberCount}
                      onChange={(e) => setMemberCount(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Group Description *
                  </label>
                  <textarea
                    rows={2}
                    value={groupDescription}
                    onChange={(e) => setGroupDescription(e.target.value)}
                    placeholder="Briefly describe your group."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-700">
                    Optional Member Names (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={memberNamesRaw}
                    onChange={(e) => setMemberNamesRaw(e.target.value)}
                    placeholder="e.g. Aarav Nair, Meera Krishnan"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={consentToDisplayMembers}
                    onChange={(e) => setConsentToDisplayMembers(e.target.checked)}
                    className="accent-slate-900"
                  />
                  Group members consent to displaying their names publicly
                </label>

                <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                  Designated Representative:{' '}
                  <span className="font-semibold text-slate-900">
                    {isAnonymous ? 'Anonymous representative' : state.currentUser.displayName}
                  </span>
                  . Group contributions are coordinated through the designated representative.
                </div>
              </div>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              Step 4: Review & Submit
            </h2>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Request Type</span>
                <span className="font-semibold capitalize text-slate-900">
                  {requestType}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Title</span>
                <span className="font-semibold text-slate-900">{title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Category</span>
                <span className="font-medium text-slate-900">{category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount Requested</span>
                <span className="font-bold text-slate-900">
                  {formatINR(Number(amountRequired) || 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Visibility</span>
                <span className="font-medium text-slate-900">
                  {isAnonymous ? 'Anonymous requester' : state.currentUser.displayName}
                </span>
              </div>
              {requestType === 'group' && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Group</span>
                  <span className="font-medium text-slate-900">
                    {groupName} ({memberCount} members)
                  </span>
                </div>
              )}
              <div className="border-t border-slate-200 pt-2">
                <div className="text-xs text-slate-500">Short Description</div>
                <p className="mt-1 text-xs text-slate-800">{shortDescription}</p>
              </div>
            </div>
          </div>
        )}

        {error && <p className="mt-4 text-xs font-medium text-red-600">{error}</p>}

        {/* Navigation Buttons */}
        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setError('');
                setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              Publish Request
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
