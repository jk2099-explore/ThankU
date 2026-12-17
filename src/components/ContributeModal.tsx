import React, { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, ShieldCheck, X } from 'lucide-react';
import { Contribution, SupportRequest } from '../types';
import { useApp } from '../context/AppContext';
import { formatDate, formatINR, getProgressPercent } from '../utils/format';

interface ContributeModalProps {
  request: SupportRequest;
  onClose: () => void;
}

const PRESET_AMOUNTS = [1, 10, 50, 100, 500, 1000];

export const ContributeModal: React.FC<ContributeModalProps> = ({ request, onClose }) => {
  const { state, contributeToRequest } = useApp();
  const [selectedPreset, setSelectedPreset] = useState<number | 'custom'>(100);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isAnonymous, setIsAnonymous] = useState<boolean>(
    state.currentUser.defaultAnonymity === 'anonymous'
  );
  const [error, setError] = useState<string>('');
  const [receipt, setReceipt] = useState<Contribution | null>(null);

  const contributionAmount =
    selectedPreset === 'custom' ? Number(customAmount) || 0 : selectedPreset;

  const updatedReceived = request.amountReceived + (contributionAmount >= 1 ? contributionAmount : 0);
  const updatedProgress = getProgressPercent(updatedReceived, request.amountRequired);

  const handleConfirm = () => {
    if (!Number.isFinite(contributionAmount) || contributionAmount < 1) {
      setError('Please enter a contribution amount of at least ₹1.');
      return;
    }
    setError('');
    const result = contributeToRequest(request.id, Math.floor(contributionAmount), isAnonymous);
    if (result) {
      setReceipt(result);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {receipt ? 'Contribution Confirmed' : 'Make a Voluntary Contribution'}
            </h2>
            <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{request.title}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {receipt ? (
          <div className="space-y-5">
            <div className="flex flex-col items-center rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
              <CheckCircle2 className="mb-3 h-11 w-11 text-emerald-600" />
              <div className="text-2xl font-bold text-slate-900">
                {formatINR(receipt.amount)}
              </div>
              <p className="mt-1 text-sm font-medium text-emerald-800">
                Simulated voluntary contribution recorded
              </p>
              <p className="mt-2 text-xs text-slate-600">
                Reference: <span className="font-mono font-semibold">{receipt.referenceNumber}</span>
              </p>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Visibility</span>
                <span className="font-medium text-slate-900">
                  {receipt.isAnonymous ? 'Anonymous contributor' : receipt.contributorName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date</span>
                <span className="font-medium text-slate-900">{formatDate(receipt.date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status</span>
                <span className="font-medium text-emerald-700">{receipt.status}</span>
              </div>
            </div>

            <p className="text-center text-xs text-slate-500">
              This prototype simulates voluntary contributions. No real money was transferred.
            </p>

            <button
              onClick={onClose}
              className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Amount Selection */}
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Select Amount (Min ₹1)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {PRESET_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setSelectedPreset(amt);
                      setError('');
                    }}
                    className={`rounded-xl border py-2.5 text-sm font-semibold transition-colors ${
                      selectedPreset === amt
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                    }`}
                  >
                    {formatINR(amt)}
                  </button>
                ))}
              </div>

              <div className="mt-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedPreset('custom')}
                  className={`mb-2 w-full rounded-xl border py-2 text-xs font-medium transition-colors ${
                    selectedPreset === 'custom'
                      ? 'border-slate-900 bg-slate-50 text-slate-900'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  Enter custom amount
                </button>
                {selectedPreset === 'custom' && (
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                      ₹
                    </span>
                    <input
                      type="number"
                      min={1}
                      step={1}
                      placeholder="Enter amount (₹1 or more)"
                      value={customAmount}
                      onChange={(e) => {
                        setCustomAmount(e.target.value);
                        setError('');
                      }}
                      className="w-full rounded-xl border border-slate-300 py-2.5 pl-8 pr-4 text-sm font-medium text-slate-900 focus:border-slate-900 focus:outline-none"
                    />
                  </div>
                )}
              </div>
              {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
            </div>

            {/* Anonymity Selection */}
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Contributor Privacy
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setIsAnonymous(false)}
                  className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                    !isAnonymous
                      ? 'border-slate-900 bg-slate-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Eye className="h-4 w-4 shrink-0 text-slate-700" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      Show my name & profile
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Listed as {state.currentUser.displayName}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setIsAnonymous(true)}
                  className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                    isAnonymous
                      ? 'border-slate-900 bg-slate-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <EyeOff className="h-4 w-4 shrink-0 text-slate-700" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      Contribute anonymously
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Displayed as Anonymous contributor
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Summary Preview */}
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Amount requested</span>
                <span className="font-medium text-slate-900">
                  {formatINR(request.amountRequired)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Current amount received</span>
                <span className="font-medium text-slate-900">
                  {formatINR(request.amountReceived)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Your contribution</span>
                <span className="font-semibold text-emerald-700">
                  +{formatINR(contributionAmount >= 1 ? Math.floor(contributionAmount) : 0)}
                </span>
              </div>
              <div className="border-t border-slate-200 pt-2">
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium text-slate-600">Updated funding progress</span>
                  <span className="font-semibold text-emerald-700">{updatedProgress}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all"
                    style={{ width: `${updatedProgress}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Mandatory Voluntary Notice */}
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-600">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <p>
                This is a voluntary contribution. It is not a loan. There is no repayment, interest or financial obligation.
              </p>
            </div>

            <button
              type="button"
              onClick={handleConfirm}
              className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              CONFIRM CONTRIBUTION
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
