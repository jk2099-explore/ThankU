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
import {
  AdditionalReturnType,
  CATEGORIES,
  Category,
  InstallmentFrequency,
  ReturnMethod,
  ReturnPaymentMethod,
  SupportPreferenceType,
} from '../types';
import { formatDate, formatINR } from '../utils/format';
import { calculateProposedReturn } from '../utils/returns';
import { DisclosureBanner } from '../components/DisclosureBanner';

const PERCENT_PRESETS = [1, 2, 5, 10, 20];

export const CreateRequestPage: React.FC = () => {
  const { state, createRequest } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Request details
  const [requestType, setRequestType] = useState<'individual' | 'group'>('individual');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category>('Education & Learning');
  const [amountRequired, setAmountRequired] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [detailedStory, setDetailedStory] = useState('');
  const [city, setCity] = useState(state.currentUser.city);

  // Step 2: Privacy & Group
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [memberCount, setMemberCount] = useState('2');
  const [groupDescription, setGroupDescription] = useState('');
  const [memberNamesRaw, setMemberNamesRaw] = useState('');
  const [consentToDisplayMembers, setConsentToDisplayMembers] = useState(true);

  // Step 3: Return preference (Option 1 default)
  const [preferenceType, setPreferenceType] = useState<SupportPreferenceType>('NONE');
  const [additionalReturnType, setAdditionalReturnType] =
    useState<AdditionalReturnType>('PERCENTAGE');
  const [percentPreset, setPercentPreset] = useState<number | 'custom'>(10);
  const [customPercent, setCustomPercent] = useState('');
  const [fixedAdditional, setFixedAdditional] = useState('');
  const [returnMethod, setReturnMethod] = useState<ReturnMethod>('ONE_TIME');
  const [installmentFrequency, setInstallmentFrequency] =
    useState<InstallmentFrequency>('Monthly');
  const [customFrequencyNote, setCustomFrequencyNote] = useState('');
  const [proposedStartDate, setProposedStartDate] = useState('');
  const [proposedCompletionDate, setProposedCompletionDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<ReturnPaymentMethod>('UPI');
  const [returnNotes, setReturnNotes] = useState('');

  // Step 4: Review acknowledgement
  const [publisherAcknowledged, setPublisherAcknowledged] = useState(false);
  const [error, setError] = useState('');

  const numericTarget = Math.max(0, Number(amountRequired) || 0);
  const resolvedAdditionalValue =
    preferenceType !== 'ORIGINAL_PLUS_ADDITIONAL'
      ? 0
      : additionalReturnType === 'PERCENTAGE'
      ? percentPreset === 'custom'
        ? Math.max(0, Number(customPercent) || 0)
        : percentPreset
      : Math.max(0, Number(fixedAdditional) || 0);

  const previewTerms = {
    id: 'preview',
    requestId: 'preview',
    preferenceType,
    additionalReturnType:
      preferenceType === 'ORIGINAL_PLUS_ADDITIONAL' ? additionalReturnType : ('NONE' as const),
    additionalReturnValue: resolvedAdditionalValue,
    returnMethod,
    installmentFrequency: returnMethod === 'INSTALLMENTS' ? installmentFrequency : undefined,
    customFrequencyNote:
      returnMethod === 'INSTALLMENTS' && installmentFrequency === 'Custom'
        ? customFrequencyNote.trim()
        : undefined,
    proposedStartDate: returnMethod === 'INSTALLMENTS' ? proposedStartDate : undefined,
    proposedCompletionDate,
    paymentMethod,
    notes: returnNotes.trim() || undefined,
    termsVersion: 1,
    createdAt: new Date().toISOString(),
  };

  const previewCalc = calculateProposedReturn(numericTarget, previewTerms);

  const validateStep1 = () => {
    if (!title.trim() || title.trim().length < 5) {
      setError('Please enter a clear request title (at least 5 characters).');
      return false;
    }
    const amt = Number(amountRequired);
    if (!Number.isFinite(amt) || amt < 100) {
      setError('Please enter an amount requested of at least ₹100.');
      return false;
    }
    if (!shortDescription.trim()) {
      setError('Please provide a short description of the purpose.');
      return false;
    }
    setError('');
    return true;
  };

  const validateStep2 = () => {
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

  const validateStep3 = () => {
    if (preferenceType === 'NONE') {
      setError('');
      return true;
    }
    if (preferenceType === 'ORIGINAL_PLUS_ADDITIONAL') {
      if (additionalReturnType === 'PERCENTAGE') {
        const val = percentPreset === 'custom' ? Number(customPercent) : percentPreset;
        if (!Number.isFinite(val) || val <= 0) {
          setError('Please enter a valid positive percentage for the additional return.');
          return false;
        }
      } else {
        const val = Number(fixedAdditional);
        if (!Number.isFinite(val) || val <= 0) {
          setError('Please enter a valid positive fixed amount for the additional return.');
          return false;
        }
      }
    }
    if (!proposedCompletionDate) {
      setError('Please select a target completion date.');
      return false;
    }
    if (returnMethod === 'INSTALLMENTS') {
      if (!proposedStartDate) {
        setError('Please select an instalment start date.');
        return false;
      }
      if (proposedCompletionDate < proposedStartDate) {
        setError('Completion date cannot be earlier than the start date.');
        return false;
      }
    }
    setError('');
    return true;
  };

  const handleNext = () => {
    if (step === 1 && !validateStep1()) return;
    if (step === 2 && !validateStep2()) return;
    if (step === 3 && !validateStep3()) return;
    setStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4);
  };

  const handleSubmit = () => {
    if (!publisherAcknowledged) {
      setError('Please acknowledge the terms and prototype disclaimer before publishing.');
      return;
    }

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
      returnTerms: {
        preferenceType,
        additionalReturnType:
          preferenceType === 'ORIGINAL_PLUS_ADDITIONAL' ? additionalReturnType : 'NONE',
        additionalReturnValue: resolvedAdditionalValue,
        returnMethod,
        installmentFrequency: returnMethod === 'INSTALLMENTS' ? installmentFrequency : undefined,
        customFrequencyNote:
          returnMethod === 'INSTALLMENTS' && installmentFrequency === 'Custom'
            ? customFrequencyNote.trim()
            : undefined,
        proposedStartDate:
          preferenceType !== 'NONE' && returnMethod === 'INSTALLMENTS'
            ? proposedStartDate
            : undefined,
        proposedCompletionDate: preferenceType !== 'NONE' ? proposedCompletionDate : undefined,
        paymentMethod: preferenceType !== 'NONE' ? paymentMethod : undefined,
        notes: preferenceType !== 'NONE' ? returnNotes.trim() || undefined : undefined,
      },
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
          Share your need or aspiration and choose how you would like to approach the support you receive.
        </p>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { num: 1, label: 'Details' },
          { num: 2, label: 'Privacy' },
          { num: 3, label: 'Support Option' },
          { num: 4, label: 'Review' },
        ].map((s) => (
          <div
            key={s.num}
            className={`rounded-xl border px-2 py-2 text-center text-xs font-semibold ${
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
        {/* STEP 1: REQUEST DETAILS */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              Step 1: Request Details
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setRequestType('individual')}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                  requestType === 'individual'
                    ? 'border-slate-900 bg-slate-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <User className="h-5 w-5 text-slate-800" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">Individual</div>
                  <div className="text-xs text-slate-500">Personal request</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRequestType('group')}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                  requestType === 'group'
                    ? 'border-slate-900 bg-slate-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <Users className="h-5 w-5 text-slate-800" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">Group</div>
                  <div className="text-xs text-slate-500">Shared goal</div>
                </div>
              </button>
            </div>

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

        {/* STEP 2: PRIVACY */}
        {step === 2 && (
          <div className="space-y-5">
            <h2 className="text-base font-semibold text-slate-900">
              Step 2: Identity &amp; Privacy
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
                  Group Details &amp; Representative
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
                    placeholder="e.g. Jampana Karthik, Meera Krishnan"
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

        {/* STEP 3: RETURN PREFERENCE */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                How would you like to approach the support you receive?
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Choose the option that fits your situation. All three options are equally respected on ThankU.
              </p>
            </div>

            <div className="space-y-3">
              {/* OPTION 1 */}
              <button
                type="button"
                onClick={() => {
                  setPreferenceType('NONE');
                  setError('');
                }}
                className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                  preferenceType === 'NONE'
                    ? 'border-slate-900 bg-slate-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Option 1 — No Return Commitment
                </div>
                <div className="mt-1 text-sm font-semibold text-slate-900">
                  I am not making any promise to return the money.
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  I am seeking support without committing to returning it. I may or may not return the money in the future.
                </p>
              </button>

              {/* OPTION 2 */}
              <button
                type="button"
                onClick={() => {
                  setPreferenceType('ORIGINAL_AMOUNT');
                  setError('');
                }}
                className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                  preferenceType === 'ORIGINAL_AMOUNT'
                    ? 'border-slate-900 bg-slate-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Option 2 — Return the Original Amount
                </div>
                <div className="mt-1 text-sm font-semibold text-slate-900">
                  I personally commit to returning the amount I receive.
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  I intend to return the original amount received, according to the timeline and schedule I specify.
                </p>
              </button>

              {/* OPTION 3 */}
              <button
                type="button"
                onClick={() => {
                  setPreferenceType('ORIGINAL_PLUS_ADDITIONAL');
                  setError('');
                }}
                className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                  preferenceType === 'ORIGINAL_PLUS_ADDITIONAL'
                    ? 'border-slate-900 bg-slate-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Option 3 — Return Original Amount + Additional Amount
                </div>
                <div className="mt-1 text-sm font-semibold text-slate-900">
                  I personally commit to returning the amount received plus an additional amount.
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  I am willing to return the original amount along with an additional amount of my choice.
                </p>
              </button>
            </div>

            {/* Dynamic Return Configuration */}
            {preferenceType !== 'NONE' && (
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                {preferenceType === 'ORIGINAL_PLUS_ADDITIONAL' && (
                  <div className="space-y-3">
                    <label className="block text-xs font-semibold text-slate-700">
                      Additional Return Proposed
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setAdditionalReturnType('PERCENTAGE')}
                        className={`rounded-xl border py-2 text-xs font-semibold ${
                          additionalReturnType === 'PERCENTAGE'
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-300 bg-white text-slate-700'
                        }`}
                      >
                        Percentage (%)
                      </button>
                      <button
                        type="button"
                        onClick={() => setAdditionalReturnType('FIXED_AMOUNT')}
                        className={`rounded-xl border py-2 text-xs font-semibold ${
                          additionalReturnType === 'FIXED_AMOUNT'
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-300 bg-white text-slate-700'
                        }`}
                      >
                        Fixed Amount (₹)
                      </button>
                    </div>

                    {additionalReturnType === 'PERCENTAGE' ? (
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-2">
                          {PERCENT_PRESETS.map((pct) => (
                            <button
                              key={pct}
                              type="button"
                              onClick={() => setPercentPreset(pct)}
                              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                                percentPreset === pct
                                  ? 'border-slate-900 bg-slate-900 text-white'
                                  : 'border-slate-300 bg-white text-slate-700'
                              }`}
                            >
                              {pct}%
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => setPercentPreset('custom')}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                              percentPreset === 'custom'
                                ? 'border-slate-900 bg-slate-900 text-white'
                                : 'border-slate-300 bg-white text-slate-700'
                            }`}
                          >
                            Custom %
                          </button>
                        </div>
                        {percentPreset === 'custom' && (
                          <input
                            type="number"
                            min={0.1}
                            step="any"
                            value={customPercent}
                            onChange={(e) => setCustomPercent(e.target.value)}
                            placeholder="Enter custom percentage"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                          />
                        )}
                      </div>
                    ) : (
                      <input
                        type="number"
                        min={1}
                        value={fixedAdditional}
                        onChange={(e) => setFixedAdditional(e.target.value)}
                        placeholder="Enter fixed additional amount (₹)"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    )}
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Return Method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setReturnMethod('ONE_TIME')}
                      className={`rounded-xl border py-2 text-xs font-semibold ${
                        returnMethod === 'ONE_TIME'
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      One-time return
                    </button>
                    <button
                      type="button"
                      onClick={() => setReturnMethod('INSTALLMENTS')}
                      className={`rounded-xl border py-2 text-xs font-semibold ${
                        returnMethod === 'INSTALLMENTS'
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      Instalments
                    </button>
                  </div>
                </div>

                {returnMethod === 'INSTALLMENTS' && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">
                        Frequency
                      </label>
                      <select
                        value={installmentFrequency}
                        onChange={(e) =>
                          setInstallmentFrequency(e.target.value as InstallmentFrequency)
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                      >
                        <option value="Weekly">Weekly</option>
                        <option value="Monthly">Monthly</option>
                        <option value="Custom">Custom</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">
                        Start Date *
                      </label>
                      <input
                        type="date"
                        value={proposedStartDate}
                        onChange={(e) => setProposedStartDate(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    {installmentFrequency === 'Custom' && (
                      <div className="sm:col-span-2">
                        <input
                          type="text"
                          value={customFrequencyNote}
                          onChange={(e) => setCustomFrequencyNote(e.target.value)}
                          placeholder="Describe custom schedule (e.g. quarterly)"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                        />
                      </div>
                    )}
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      {returnMethod === 'INSTALLMENTS'
                        ? 'Expected Completion Date *'
                        : 'Target Return Date *'}
                    </label>
                    <input
                      type="date"
                      value={proposedCompletionDate}
                      onChange={(e) => setProposedCompletionDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Proposed Payment Method
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) =>
                        setPaymentMethod(e.target.value as ReturnPaymentMethod)
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="UPI">UPI</option>
                      <option value="Bank transfer">Bank transfer</option>
                      <option value="Other">Other</option>
                      <option value="To be mutually decided">To be mutually decided</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Explanatory Message (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={returnNotes}
                    onChange={(e) => setReturnNotes(e.target.value)}
                    placeholder="Share any context about your proposed return schedule."
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>

                {/* Live Calculation Preview */}
                <div className="space-y-1.5 rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
                  <div className="font-semibold text-slate-900">
                    Return Calculation Preview (if fully funded at {formatINR(numericTarget)})
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Original amount received</span>
                    <span>{formatINR(previewCalc.principal)}</span>
                  </div>
                  {preferenceType === 'ORIGINAL_PLUS_ADDITIONAL' && (
                    <div className="flex justify-between text-slate-600">
                      <span>Additional return proposed</span>
                      <span>+{formatINR(previewCalc.additional)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-slate-100 pt-1.5 font-bold text-slate-900">
                    <span>Total proposed return</span>
                    <span>{formatINR(previewCalc.total)}</span>
                  </div>
                  <p className="pt-1 text-[11px] text-slate-500">
                    Note: If partially funded, any return calculation is always based on the actual amount received.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 4: REVIEW & PUBLISH */}
        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              Step 4: Review &amp; Publish
            </h2>

            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Request Type</span>
                <span className="font-semibold capitalize text-slate-900">{requestType}</span>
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
                  {formatINR(numericTarget)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Visibility</span>
                <span className="font-medium text-slate-900">
                  {isAnonymous ? 'Anonymous requester' : state.currentUser.displayName}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2">
                <span className="text-slate-500">Support Option</span>
                <span className="font-semibold text-slate-900">
                  {preferenceType === 'NONE'
                    ? 'Option 1 — No return commitment'
                    : preferenceType === 'ORIGINAL_AMOUNT'
                    ? 'Option 2 — Return original amount'
                    : 'Option 3 — Original + additional'}
                </span>
              </div>
              {preferenceType !== 'NONE' && (
                <>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Total proposed return (at target)</span>
                    <span className="font-bold text-slate-900">
                      {formatINR(previewCalc.total)}
                    </span>
                  </div>
                  {proposedCompletionDate && (
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Target completion</span>
                      <span className="font-medium text-slate-900">
                        {formatDate(proposedCompletionDate)}
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 p-3.5 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={publisherAcknowledged}
                onChange={(e) => {
                  setPublisherAcknowledged(e.target.checked);
                  setError('');
                }}
                className="mt-0.5 h-4 w-4 shrink-0 accent-slate-900"
              />
              <span>
                I understand that ThankU is a facilitator and record-keeper only, does not guarantee funding or returns, and that all prototype transactions are simulated.
              </span>
            </label>

            <DisclosureBanner compact />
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
