import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  EyeOff,
  Flag,
  Heart,
  MapPin,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PublicProfile } from '../types';
import { formatDate, formatINR, getProgressPercent } from '../utils/format';
import { ContributeModal } from '../components/ContributeModal';
import { ReportModal } from '../components/ReportModal';
import { DisclosureBanner } from '../components/DisclosureBanner';

export const RequestDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { state, getPublicProfile, sendGratitude } = useApp();

  const request = state.requests.find((r) => r.id === id);
  const [showContribute, setShowContribute] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [publicProfileModal, setPublicProfileModal] = useState<PublicProfile | null>(null);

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

  const handleOpenRequesterProfile = () => {
    if (request.isAnonymous) return;
    const profile = getPublicProfile(request.requesterId);
    if (profile) setPublicProfileModal(profile);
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
                {request.contributors.map((c) => (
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
                        <div className="text-sm font-medium text-slate-900">
                          {c.isAnonymous ? 'Anonymous contributor' : c.contributorName}
                        </div>
                        <div className="text-xs text-slate-500">{formatDate(c.date)}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-emerald-700">
                        {formatINR(c.amount)}
                      </span>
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
                ))}
              </div>
            )}
          </div>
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

                <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs">
                  <div>
                    <div className="font-bold text-slate-900">
                      {request.requesterGratitudeShared}
                    </div>
                    <div className="text-[11px] text-slate-500">Gratitude shared</div>
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">
                      {request.requesterGratitudeReceived}
                    </div>
                    <div className="text-[11px] text-slate-500">Gratitude received</div>
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">
                      {request.requesterPreviousRequests}
                    </div>
                    <div className="text-[11px] text-slate-500">Prev. requests</div>
                  </div>
                </div>

                <button
                  onClick={handleOpenRequesterProfile}
                  className="w-full rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  View Public Profile
                </button>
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

      {/* Public Profile Modal */}
      {publicProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
                  {publicProfileModal.initials}
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {publicProfileModal.displayName}
                  </h3>
                  {publicProfileModal.city && (
                    <p className="text-xs text-slate-500">{publicProfileModal.city}</p>
                  )}
                </div>
              </div>
              <button
                onClick={() => setPublicProfileModal(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600">{publicProfileModal.bio}</p>
            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs">
              <div>
                <div className="font-bold text-slate-900">
                  {publicProfileModal.gratitudeShared}
                </div>
                <div className="text-[11px] text-slate-500">Gratitude shared</div>
              </div>
              <div>
                <div className="font-bold text-slate-900">
                  {publicProfileModal.gratitudeReceived}
                </div>
                <div className="text-[11px] text-slate-500">Gratitude received</div>
              </div>
              <div>
                <div className="font-bold text-slate-900">
                  {publicProfileModal.previousRequestsCount}
                </div>
                <div className="text-[11px] text-slate-500">Public requests</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
