import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Heart,
  RefreshCw,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Contribution, SupportRequest } from '../types';
import { formatDate, formatDateTime, formatINR, getProgressPercent } from '../utils/format';
import {
  calculateProposedReturn,
  getRequestReturnStatus,
  getReturnPreferenceLabel,
} from '../utils/returns';
import { RecordReturnModal } from '../components/RecordReturnModal';
import { DisclosureBanner } from '../components/DisclosureBanner';

type ActivityTab =
  | 'contributions'
  | 'received'
  | 'returns-made'
  | 'returns-received'
  | 'requests';

const GRATITUDE_OPTIONS = [
  'Thank you for your support.',
  'Your generosity made a difference.',
  'I appreciate your contribution.',
];

export const ActivityPage: React.FC = () => {
  const {
    state,
    myRequests,
    sendGratitude,
    confirmReturn,
    disputeReturn,
  } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get('tab');
  const resolvedTab: ActivityTab =
    paramTab === 'received' ||
    paramTab === 'requests' ||
    paramTab === 'contributions' ||
    paramTab === 'returns-made' ||
    paramTab === 'returns-received'
      ? paramTab
      : 'contributions';

  const [tab, setTab] = useState<ActivityTab>(resolvedTab);
  const [selectedTx, setSelectedTx] = useState<Contribution | null>(null);
  const [gratitudeTarget, setGratitudeTarget] = useState<Contribution | null>(null);
  const [gratitudeMessage, setGratitudeMessage] = useState(GRATITUDE_OPTIONS[0]);
  const [recordTarget, setRecordTarget] = useState<{
    request: SupportRequest;
    contribution?: Contribution;
  } | null>(null);

  useEffect(() => {
    setTab(resolvedTab);
  }, [resolvedTab]);

  const handleTabChange = (nextTab: ActivityTab) => {
    setTab(nextTab);
    setSearchParams({ tab: nextTab });
  };

  const getRequesterLabel = (requestId: string): string => {
    const req = state.requests.find((r) => r.id === requestId);
    if (!req) return 'Community requester';
    return req.isAnonymous ? 'Anonymous requester' : req.requesterName;
  };

  const returnsMade = state.returnRecords.filter(
    (r) => r.requesterId === state.currentUser.id
  );
  const returnsReceived = state.returnRecords.filter(
    (r) => r.contributorId === state.currentUser.id
  );

  const handleSendGratitude = () => {
    if (!gratitudeTarget) return;
    sendGratitude(gratitudeTarget.id, gratitudeMessage);
    setGratitudeTarget(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Activity</h1>
        <p className="mt-1 text-sm text-slate-500">
          Track your voluntary contributions, support received, return reports, and created requests.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5">
        {[
          {
            id: 'contributions' as const,
            label: `Contributions Made (${state.contributionsMade.length})`,
          },
          {
            id: 'received' as const,
            label: `Support Received (${state.supportReceived.length})`,
          },
          {
            id: 'returns-made' as const,
            label: `Returns Made (${returnsMade.length})`,
          },
          {
            id: 'returns-received' as const,
            label: `Returns Received (${returnsReceived.length})`,
          },
          {
            id: 'requests' as const,
            label: `Requests Created (${myRequests.length})`,
          },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => handleTabChange(t.id)}
            className={`flex-1 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
              tab === t.id
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Contributions Made */}
      {tab === 'contributions' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {state.contributionsMade.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No contributions made yet. Explore requests to support someone.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {state.contributionsMade.map((c) => {
                const terms = c.acknowledgedTermsSnapshot;
                const returnedForContrib = state.returnRecords
                  .filter((r) => r.contributionId === c.id)
                  .reduce((s, r) => s + r.amount, 0);
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedTx(c)}
                    className="flex w-full flex-col justify-between gap-3 p-4 text-left transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:px-6"
                  >
                    <div className="space-y-1">
                      <div className="text-sm font-semibold text-slate-900">
                        {c.requestTitle}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>
                          To:{' '}
                          <strong className="text-slate-700">
                            {getRequesterLabel(c.requestId)}
                          </strong>
                        </span>
                        <span>·</span>
                        <span className="font-mono">{c.referenceNumber}</span>
                        <span>·</span>
                        <span>{formatDateTime(c.date)}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          {c.isAnonymous ? (
                            <>
                              <EyeOff className="h-3 w-3" /> Anonymous
                            </>
                          ) : (
                            <>
                              <Eye className="h-3 w-3" /> Public
                            </>
                          )}
                        </span>
                      </div>
                      {terms && (
                        <div className="text-[11px] text-slate-500">
                          Acknowledged: {getReturnPreferenceLabel(terms)}
                          {terms.preferenceType !== 'NONE' && (
                            <span>
                              {' '}
                              · Proposed return: {formatINR(c.allocatedTotalProposedReturn)} ·
                              Returned: {formatINR(returnedForContrib)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                        {c.status}
                      </span>
                      <span className="text-base font-bold text-slate-900">
                        {formatINR(c.amount)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Support Received */}
      {tab === 'received' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {state.supportReceived.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No support received yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {state.supportReceived.map((c) => {
                const req = state.requests.find((r) => r.id === c.requestId);
                const retStatus = req
                  ? getRequestReturnStatus(req, state.returnRecords)
                  : 'Not started';
                return (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:px-6"
                  >
                    <button
                      onClick={() => setSelectedTx(c)}
                      className="space-y-1 text-left"
                    >
                      <div className="text-sm font-semibold text-slate-900">
                        {c.requestTitle}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>
                          From:{' '}
                          <strong className="text-slate-700">
                            {c.isAnonymous ? 'Anonymous contributor' : c.contributorName}
                          </strong>
                        </span>
                        <span>·</span>
                        <span className="font-mono">{c.referenceNumber}</span>
                        <span>·</span>
                        <span>{formatDateTime(c.date)}</span>
                      </div>
                      {req && (
                        <div className="text-[11px] text-slate-500">
                          {getReturnPreferenceLabel(req.returnTerms)}
                          {req.returnTerms.preferenceType !== 'NONE' && (
                            <span>
                              {' '}
                              · Proposed return: {formatINR(c.allocatedTotalProposedReturn)} ·{' '}
                              {retStatus}
                            </span>
                          )}
                        </div>
                      )}
                    </button>

                    <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                      {req && req.returnTerms.preferenceType !== 'NONE' && (
                        <button
                          onClick={() => setRecordTarget({ request: req, contribution: c })}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <RefreshCw className="h-3 w-3" />
                          Record Return
                        </button>
                      )}
                      {c.gratitudeSent ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                          <Heart className="h-3 w-3 fill-emerald-600 text-emerald-600" />
                          Gratitude sent
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            setGratitudeMessage(GRATITUDE_OPTIONS[0]);
                            setGratitudeTarget(c);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Heart className="h-3.5 w-3.5 text-emerald-600" />
                          Send Gratitude
                        </button>
                      )}
                      <span className="text-base font-bold text-emerald-700">
                        +{formatINR(c.amount)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Returns Made */}
      {tab === 'returns-made' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {returnsMade.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No returns reported yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {returnsMade.map((ret) => (
                <div
                  key={ret.id}
                  className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:px-6"
                >
                  <div className="space-y-1">
                    <Link
                      to={`/requests/${ret.requestId}`}
                      className="text-sm font-semibold text-slate-900 hover:underline"
                    >
                      {ret.requestTitle}
                    </Link>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>
                        To:{' '}
                        <strong className="text-slate-700">
                          {ret.contributorIsAnonymous
                            ? 'Anonymous contributor'
                            : ret.contributorName}
                        </strong>
                      </span>
                      <span>·</span>
                      <span>{ret.paymentMethod}</span>
                      {ret.referenceId && (
                        <>
                          <span>·</span>
                          <span className="font-mono">{ret.referenceId}</span>
                        </>
                      )}
                      <span>·</span>
                      <span>{formatDateTime(ret.date)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                      {ret.confirmationStatus}
                    </span>
                    <span className="text-base font-bold text-slate-900">
                      {formatINR(ret.amount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Returns Received */}
      {tab === 'returns-received' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {returnsReceived.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No returns received yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {returnsReceived.map((ret) => (
                <div
                  key={ret.id}
                  className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:px-6"
                >
                  <div className="space-y-1">
                    <Link
                      to={`/requests/${ret.requestId}`}
                      className="text-sm font-semibold text-slate-900 hover:underline"
                    >
                      {ret.requestTitle}
                    </Link>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>
                        From:{' '}
                        <strong className="text-slate-700">
                          {ret.requesterIsAnonymous
                            ? 'Anonymous requester'
                            : ret.requesterName}
                        </strong>
                      </span>
                      <span>·</span>
                      <span>{ret.paymentMethod}</span>
                      {ret.referenceId && (
                        <>
                          <span>·</span>
                          <span className="font-mono">{ret.referenceId}</span>
                        </>
                      )}
                      <span>·</span>
                      <span>{formatDateTime(ret.date)}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {ret.confirmationStatus === 'Pending confirmation' ? (
                      <>
                        <button
                          onClick={() => confirmReturn(ret.id)}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          Confirm Return
                        </button>
                        <button
                          onClick={() => disputeReturn(ret.id)}
                          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Dispute
                        </button>
                      </>
                    ) : (
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          ret.confirmationStatus === 'Confirmed by contributor'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {ret.confirmationStatus}
                      </span>
                    )}
                    <span className="text-base font-bold text-emerald-700">
                      +{formatINR(ret.amount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Requests Created */}
      {tab === 'requests' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {myRequests.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              You have not created any requests yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {myRequests.map((r) => {
                const pct = getProgressPercent(r.amountReceived, r.amountRequired);
                const proposed = calculateProposedReturn(r.amountReceived, r.returnTerms);
                return (
                  <div
                    key={r.id}
                    className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:px-6"
                  >
                    <Link to={`/requests/${r.id}`} className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900 hover:underline">
                          {r.title}
                        </span>
                        {r.isAnonymous && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            Anonymous
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        {r.category} · Published {formatDate(r.datePublished)} ·{' '}
                        {r.contributorCount} contributors
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {getReturnPreferenceLabel(r.returnTerms)}
                        {r.returnTerms.preferenceType !== 'NONE' && (
                          <span> · Total proposed return: {formatINR(proposed.total)}</span>
                        )}
                      </div>
                    </Link>

                    <div className="flex items-center gap-3">
                      {r.returnTerms.preferenceType !== 'NONE' && r.contributors.length > 0 && (
                        <button
                          onClick={() => setRecordTarget({ request: r })}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Record Return
                        </button>
                      )}
                      <div className="text-right">
                        <div className="text-sm font-bold text-slate-900">
                          {formatINR(r.amountReceived)} / {formatINR(r.amountRequired)}
                        </div>
                        <div className="text-xs font-semibold text-emerald-700">
                          {pct}% funded
                        </div>
                      </div>
                      <Link to={`/requests/${r.id}`}>
                        <ArrowUpRight className="h-4 w-4 text-slate-400" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <DisclosureBanner compact />

      {/* Transaction Details Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <h2 className="text-base font-semibold text-slate-900">
                  Transaction Details
                </h2>
              </div>
              <button
                onClick={() => setSelectedTx(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Reference</span>
                <span className="font-mono font-semibold text-slate-900">
                  {selectedTx.referenceNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount</span>
                <span className="font-bold text-slate-900">
                  {formatINR(selectedTx.amount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date &amp; Time</span>
                <span className="font-medium text-slate-900">
                  {formatDateTime(selectedTx.date)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Privacy</span>
                <span className="font-medium text-slate-900">
                  {selectedTx.isAnonymous ? 'Anonymous' : 'Public'}
                </span>
              </div>
              {selectedTx.acknowledgedTermsSnapshot && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Terms Snapshot</span>
                  <span className="text-right text-xs font-medium text-slate-900">
                    {getReturnPreferenceLabel(selectedTx.acknowledgedTermsSnapshot)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500">Status</span>
                <span className="font-semibold text-emerald-700">
                  {selectedTx.status}
                </span>
              </div>
              <div className="border-t border-slate-200 pt-2">
                <div className="text-xs text-slate-500">Related Request</div>
                <Link
                  to={`/requests/${selectedTx.requestId}`}
                  onClick={() => setSelectedTx(null)}
                  className="mt-0.5 block text-xs font-semibold text-slate-900 underline"
                >
                  {selectedTx.requestTitle}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Gratitude Modal */}
      {gratitudeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Send Voluntary Gratitude
              </h2>
              <button
                onClick={() => setGratitudeTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mb-4 text-xs text-slate-500">
              Gratitude is an optional expression of appreciation, never an obligation.
            </p>
            <div className="space-y-2">
              {GRATITUDE_OPTIONS.map((msg) => (
                <label
                  key={msg}
                  className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-sm hover:bg-slate-50"
                >
                  <input
                    type="radio"
                    name="gratitude"
                    checked={gratitudeMessage === msg}
                    onChange={() => setGratitudeMessage(msg)}
                    className="accent-slate-900"
                  />
                  <span className="text-slate-800">{msg}</span>
                </label>
              ))}
            </div>
            <button
              onClick={handleSendGratitude}
              className="mt-5 w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Send Acknowledgement
            </button>
          </div>
        </div>
      )}

      {/* Record Return Modal */}
      {recordTarget && (
        <RecordReturnModal
          request={recordTarget.request}
          contribution={recordTarget.contribution}
          onClose={() => setRecordTarget(null)}
        />
      )}
    </div>
  );
};
