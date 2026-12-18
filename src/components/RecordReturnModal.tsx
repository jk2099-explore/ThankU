import React, { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { Contribution, ReturnPaymentMethod, SupportRequest } from '../types';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/format';

interface RecordReturnModalProps {
  request: SupportRequest;
  contribution?: Contribution;
  onClose: () => void;
}

const PAYMENT_METHODS: ReturnPaymentMethod[] = [
  'UPI',
  'Bank transfer',
  'Other',
  'To be mutually decided',
];

export const RecordReturnModal: React.FC<RecordReturnModalProps> = ({
  request,
  contribution,
  onClose,
}) => {
  const { recordReturn } = useApp();
  const availableContribs = request.contributors;
  const [selectedContribId, setSelectedContribId] = useState<string>(
    contribution?.id ?? availableContribs[0]?.id ?? ''
  );
  const [amount, setAmount] = useState<string>(
    contribution ? String(contribution.allocatedTotalProposedReturn || contribution.amount) : ''
  );
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState<ReturnPaymentMethod>(
    request.returnTerms.paymentMethod ?? 'UPI'
  );
  const [referenceId, setReferenceId] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContribId) {
      setError('No contributor record found to allocate this return.');
      return;
    }
    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt < 1) {
      setError('Please enter a valid return amount of at least ₹1.');
      return;
    }
    setError('');
    recordReturn({
      requestId: request.id,
      contributionId: selectedContribId,
      amount: Math.round(amt),
      date: new Date(date).toISOString(),
      paymentMethod,
      referenceId,
      notes,
    });
    setDone(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Record Return</h2>
            <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{request.title}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {done ? (
          <div className="space-y-4 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <div className="text-sm font-medium text-slate-800">
              Simulated return of {formatINR(Number(amount))} recorded as &ldquo;Reported by requester&rdquo;.
            </div>
            <p className="text-xs text-slate-500">
              Return information is user-reported and pending contributor confirmation.
            </p>
            <button
              onClick={onClose}
              className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Done
            </button>
          </div>
        ) : availableContribs.length === 0 ? (
          <div className="space-y-4 text-center">
            <p className="text-sm text-slate-600">
              No individual contributor records are available on this request yet.
            </p>
            <button
              onClick={onClose}
              className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Contributor
              </label>
              <select
                value={selectedContribId}
                onChange={(e) => setSelectedContribId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {availableContribs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.isAnonymous ? 'Anonymous contributor' : c.contributorName} (
                    {formatINR(c.amount)})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Amount Returned (₹) *
                </label>
                <input
                  type="number"
                  min={1}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 2500"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Date *
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as ReturnPaymentMethod)
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Reference Identifier (Optional)
              </label>
              <input
                type="text"
                value={referenceId}
                onChange={(e) => setReferenceId(e.target.value)}
                placeholder="e.g. UPI Ref / Bank Ref"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional note for the contributor"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}

            <p className="rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-500">
              Returns are user-reported and simulated. ThankU does not independently verify transfers.
            </p>

            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Submit Return Report
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
