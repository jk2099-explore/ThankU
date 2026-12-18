import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  EyeOff,
  Flag,
  Heart,
  MapPin,
  MessageSquarePlus,
  RefreshCw,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Contribution } from '../types';
import { formatDate, formatDateTime, formatINR, getProgressPercent } from '../utils/format';
import {
  calculateProposedReturn,
  getReconciledAllocations,
  getRequestReturnStatus,
  getReturnPreferenceLabel,
} from '../utils/returns';
import { ContributeModal } from '../components/ContributeModal';
import { ReportModal } from '../components/ReportModal';
import { RecordReturnModal } from '../components/RecordReturnModal';
import { DisclosureBanner } from '../components/DisclosureBanner';

export const RequestDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    state,
    getUserMetrics,
    sendGratitude,
    confirmReturn,
    disputeReturn,
    addRequestUpdate,
  } = useApp();

  const request = state.requests.find((r) => r.id === id);
  const [showContribute, setShowContribute] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [returnTargetContrib, setReturnTargetContrib] = useState<Contribution | undefined>(
    undefined
  );
  const [showRecordReturn, setShowRecordReturn] = useState(false);
  const [updateText, setUpdateText] = useState('');

  if (!request) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <p className="text-sm font-medium text-slate-700">Request not found.</p>
        <Link
          to="/explore"
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
        >
          Back to Explore
        </Link>
      </div>
    );
  }

  const progress = getProgressPercent(request.amountReceived, request.amountRequired);
  const remaining = Math.max(0, request.amountRequired - request.amountReceived);
  const isOwner = request.requesterId === state.currentUser.id;
  const requesterMetrics = !request.isAnonymous
    ? getUserMetrics(request.requesterId, false)
    : null;

  const terms = request.returnTerms;
  const proposedReturn = calculateProposedReturn(request.amountReceived, terms);
  const allocations = getReconciledAllocations(request.contributors, terms);
  const requestReturns = state.returnRecords.filter((r) => r.requestId === request.id);
  const totalReturnedSoFar = requestReturns.reduce((s, r) => s + r.amount, 0);
  const remainingProposedReturn = Math.max(0, proposedReturn.total - totalReturnedSoFar);
  const returnStatus = getRequestReturnStatus(request, state.returnRecords);

  const handlePostUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateText.trim()) return;
    addRequestUpdate(request.id, updateText);
    setUpdateText('');
  };

  return (
    <div className="space-y-6">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Explore
      </Link>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Details */}
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                {request.category}
              </span>
              {request.type === 'group' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white">
                  <Users className="h-3.5 w-3.5" />
                  Group Request
                </span>
              )}
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  request.status === 'Fulfilled'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {request.status}
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {request.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                Published {formatDate(request.datePublished)}
              </span>
              {!request.isAnonymous && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {request.city}
                </span>
              )}
            </div>

            <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
              <h2 className="text-sm font-semibold text-slate-900">Purpose</h2>
              <p className="text-sm leading-relaxed text-slate-700">
                {request.shortDescription}
              </p>
              {request.detailedStory && (
                <p className="text-sm leading-relaxed text-slate-600">
                  {request.detailedStory}
                </p>
              )}
            </div>
          </div>

          {/* Support Preference & Return Terms */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900">
                Support Preference &amp; Return Terms
              </h2>
              {terms.preferenceType !== 'NONE' && (
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                  {returnStatus}
                </span>
              )}
            </div>

            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-sm font-semibold text-slate-900">
                {getReturnPreferenceLabel(terms)}
              </div>
              {terms.preferenceType === 'NONE' ? (
                <p className="mt-1 text-xs text-slate-600">
                  No return commitment. The requester has not promised to return the amount received.
                </p>
              ) : (
                <div className="mt-3 space-y-2 text-xs">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div>
                      <span className="text-slate-500">Actual amount received:</span>{' '}
                      <span className="font-semibold text-slate-900">
                        {formatINR(proposedReturn.principal)}
                      </span>
                    </div>
                    {terms.preferenceType === 'ORIGINAL_PLUS_ADDITIONAL' && (
                      <div>
                        <span className="text-slate-500">Additional return proposed:</span>{' '}
                        <span className="font-semibold text-slate-900">
                          {formatINR(proposedReturn.additional)}
                        </span>
                      </div>
                    )}
                    <div>
                      <span className="text-slate-500">Total proposed return:</span>{' '}
                      <span className="font-bold text-slate-900">
                        {formatINR(proposedReturn.total)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Returned so far (reported):</span>{' '}
                      <span className="font-semibold text-emerald-700">
                        {formatINR(totalReturnedSoFar)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Remaining proposed return:</span>{' '}
                      <span className="font-semibold text-slate-900">
                        {formatINR(remainingProposedReturn)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Schedule:</span>{' '}
                      <span className="font-medium text-slate-900">
                        {terms.returnMethod === 'ONE_TIME'
                          ? 'One-time return'
                          : `${terms.installmentFrequency ?? 'Custom'} instalments`}
                      </span>
                    </div>
                    {terms.proposedCompletionDate && (
                      <div>
                        <span className="text-slate-500">Target completion:</span>{' '}
                        <span className="font-medium text-slate-900">
                          {formatDate(terms.proposedCompletionDate)}
                        </span>
                      </div>
                    )}
                    <div>
                      <span className="text-slate-500">Payment method:</span>{' '}
                      <span className="font-medium text-slate-900">
                        {terms.paymentMethod ?? 'To be mutually decided'}
                      </span>
                    </div>
                  </div>
                  {terms.notes && (
                    <p className="border-t border-slate-200 pt-2 text-slate-600">
                      Note: {terms.notes}
                    </p>
                  )}
                  <p className="border-t border-slate-200 pt-2 text-[11px] text-slate-500">
                    This is an unsecured personal commitment. ThankU does not guarantee repayment, insure contributions, or enforce collections.
                  </p>
                </div>
              )}
            </div>

            {isOwner && terms.preferenceType !== 'NONE' && request.contributors.length > 0 && (
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setReturnTargetContrib(undefined);
                    setShowRecordReturn(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Record Return
                </button>
              </div>
            )}
          </div>

          {/* Group Request Info */}
          {request.type === 'group' && request.groupInfo && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="mb-3 flex items-center gap-2">
                <Users className="h-5 w-5 text-slate-800" />
                <h2 className="text-base font-semibold text-slate-900">
                  Group Details: {request.groupInfo.groupName}
                </h2>
              </div>
              <p className="text-sm text-slate-600">{request.groupInfo.description}</p>

              <div className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-slate-500">Number of members:</span>{' '}
                  <span className="font-semibold text-slate-900">
                    {request.groupInfo.memberCount}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Designated representative:</span>{' '}
                  <span className="font-semibold text-slate-900">
                    {request.isAnonymous
                      ? 'Anonymous representative'
                      : request.groupInfo.representativeName}
                  </span>
                </div>
              </div>

              {request.groupInfo.consentToDisplayMembers &&
                request.groupInfo.memberNames &&
                request.groupInfo.memberNames.length > 0 &&
                !request.isAnonymous && (
                  <div className="mt-4">
                    <div className="mb-2 text-xs font-semibold text-slate-500">
                      Group Members (with consent)
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {request.groupInfo.memberNames.map((name, idx) => (
                        <span
                          key={idx}
                          className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

              <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                Group contributions are coordinated through the designated representative.
              </p>
            </div>
          )}

          {/* Requester Updates */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-3 text-base font-semibold text-slate-900">
              Updates from Requester
            </h2>
            {isOwner && (
              <form onSubmit={handlePostUpdate} className="mb-4 flex gap-2">
                <input
                  type="text"
                  value={updateText}
                  onChange={(e) => setUpdateText(e.target.value)}
                  placeholder="Share an update with contributors..."
                  className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  Post
                </button>
              </form>
            )}
            {!request.updates || request.updates.length === 0 ? (
              <p className="text-xs text-slate-500">No updates posted yet.</p>
            ) : (
              <div className="space-y-2.5">
                {request.updates.map((u) => (
                  <div key={u.id} className="rounded-xl bg-slate-50 p-3 text-xs">
                    <div className="font-medium text-slate-500">{formatDateTime(u.date)}</div>
                    <p className="mt-1 text-slate-800">{u.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Contributors List */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Contributors ({request.contributorCount})
              </h2>
            </div>

            {request.contributors.length === 0 ? (
              <p className="text-sm text-slate-500">
                {request.contributorCount > 0
                  ? `${request.contributorCount} community members have contributed to this request.`
                  : 'Be the first to make a voluntary contribution.'}
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {request.contributors.map((c) => {
                  const alloc = allocations.get(c.id);
                  return (
                    <div
                      key={c.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                          {c.isAnonymous ? (
                            <EyeOff className="h-4 w-4 text-slate-500" />
                          ) : (
                            c.contributorInitials
                          )}
                        </div>
                        <div>
                          {c.isAnonymous ? (
                            <div className="text-sm font-medium text-slate-900">
                              Anonymous contributor
                            </div>
                          ) : (
                            <Link
                              to={`/users/${c.contributorId}`}
                              className="text-sm font-medium text-slate-900 hover:underline"
                            >
                              {c.contributorName}
                            </Link>
                          )}
                          <div className="text-xs text-slate-500">
                            {formatDate(c.date)}
                            {terms.preferenceType !== 'NONE' && alloc && (
                              <span> · Proposed return: {formatINR(alloc.total)}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-semibold text-emerald-700">
                          {formatINR(c.amount)}
                        </span>
                        {isOwner && terms.preferenceType !== 'NONE' && (
                          <button
                            onClick={() => {
                              setReturnTargetContrib(c);
                              setShowRecordReturn(true);
                            }}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Record Return
                          </button>
                        )}
                        {isOwner && !c.gratitudeSent && (
                          <button
                            onClick={() =>
                              sendGratitude(c.id, 'Thank you for your support.')
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Heart className="h-3.5 w-3.5 text-emerald-600" />
                            Send Gratitude
                          </button>
                        )}
                        {c.gratitudeSent && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                            <Heart className="h-3.5 w-3.5 fill-emerald-600 text-emerald-600" />
                            Gratitude sent
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Reported Returns for this Request */}
          {requestReturns.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="mb-3 text-base font-semibold text-slate-900">
                Reported Return Updates
              </h2>
              <div className="divide-y divide-slate-100">
                {requestReturns.map((ret) => {
                  const isRecipientContributor =
                    ret.contributorId === state.currentUser.id;
                  return (
                    <div
                      key={ret.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-900">
                          {formatINR(ret.amount)} · {ret.paymentMethod}
                        </div>
                        <div className="text-slate-500">
                          {formatDateTime(ret.date)} · {ret.reportedStatus} ·{' '}
                          <span className="font-medium text-slate-700">
                            {ret.confirmationStatus}
                          </span>
                        </div>
                      </div>
                      {isRecipientContributor &&
                        ret.confirmationStatus === 'Pending confirmation' && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => confirmReturn(ret.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 font-semibold text-white hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Confirm
                            </button>
                            <button
                              onClick={() => disputeReturn(ret.id)}
                              className="rounded-lg border border-slate-300 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              Dispute
                            </button>
                          </div>
                        )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Funding Progress + Requester + Actions */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="space-y-1">
              <div className="text-2xl font-bold text-slate-900">
                {formatINR(request.amountReceived)}
              </div>
              <div className="text-xs text-slate-500">
                received of {formatINR(request.amountRequired)} requested
              </div>
            </div>

            <div className="my-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mb-5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-slate-50 p-2.5">
                <div className="text-xs font-bold text-slate-900">{progress}%</div>
                <div className="text-[11px] text-slate-500">Funded</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5">
                <div className="text-xs font-bold text-slate-900">
                  {formatINR(remaining)}
                </div>
                <div className="text-[11px] text-slate-500">Remaining</div>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5">
                <div className="text-xs font-bold text-slate-900">
                  {request.contributorCount}
                </div>
                <div className="text-[11px] text-slate-500">Contributors</div>
              </div>
            </div>

            <button
              onClick={() => setShowContribute(true)}
              className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              CONTRIBUTE
            </button>

            <button
              onClick={() => setShowReport(true)}
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <Flag className="h-3.5 w-3.5" />
              {request.reported ? 'Reported' : 'REPORT REQUEST'}
            </button>
          </div>

          {/* Requester Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Requester
            </h2>

            {request.isAnonymous ? (
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                  <EyeOff className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Anonymous requester
                  </div>
                  <p className="text-xs text-slate-500">
                    Identity is hidden from other platform users.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                    {request.requesterInitials}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {request.requesterName}
                    </div>
                    <div className="text-xs text-slate-500">{request.requesterCity}</div>
                  </div>
                </div>

                {requesterMetrics && (
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs">
                    <div>
                      <div className="font-bold text-slate-900">
                        {formatINR(requesterMetrics.gratitudeShown)}
                      </div>
                      <div className="text-[11px] text-slate-500">Gratitude Shown</div>
                    </div>
                    <div>
                      <div className="font-bold text-slate-900">
                        {formatINR(requesterMetrics.gratitudeReceived)}
                      </div>
                      <div className="text-[11px] text-slate-500">Gratitude Received</div>
                    </div>
                  </div>
                )}

                <Link
                  to={`/users/${request.requesterId}`}
                  className="block w-full rounded-xl border border-slate-200 py-2 text-center text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  View Public Profile
                </Link>
              </div>
            )}
          </div>

          <DisclosureBanner compact />
        </div>
      </div>

      {showContribute && (
        <ContributeModal
          request={request}
          onClose={() => setShowContribute(false)}
        />
      )}

      {showReport && (
        <ReportModal
          requestId={request.id}
          requestTitle={request.title}
          onClose={() => setShowReport(false)}
        />
      )}

      {showRecordReturn && (
        <RecordReturnModal
          request={request}
          contribution={returnTargetContrib}
          onClose={() => setShowRecordReturn(false)}
        />
      )}
    </div>
  );
};
