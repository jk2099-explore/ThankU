import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, EyeOff, Users, ArrowRight } from 'lucide-react';
import { SupportRequest } from '../types';
import { formatDate, formatINR, getProgressPercent } from '../utils/format';
import { getReturnPreferenceLabel } from '../utils/returns';

interface RequestCardProps {
  request: SupportRequest;
}

export const RequestCard: React.FC<RequestCardProps> = ({ request }) => {
  const progress = getProgressPercent(request.amountReceived, request.amountRequired);
  const displayRequester = request.isAnonymous
    ? 'Anonymous requester'
    : request.requesterName;

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            {request.category}
          </span>
          <div className="flex items-center gap-1.5">
            {request.type === 'group' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-1 text-xs font-medium text-white">
                <Users className="h-3 w-3" />
                Group
              </span>
            )}
            {request.status === 'Fulfilled' && (
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                Fulfilled
              </span>
            )}
          </div>
        </div>

        <h3 className="mb-2 line-clamp-2 text-base font-semibold leading-snug text-slate-900">
          {request.title}
        </h3>

        <div className="mb-3 flex items-center gap-2 text-xs text-slate-500">
          {request.isAnonymous ? (
            <span className="inline-flex items-center gap-1 text-slate-600">
              <EyeOff className="h-3.5 w-3.5" />
              Anonymous requester
            </span>
          ) : (
            <span className="font-medium text-slate-700">{displayRequester}</span>
          )}
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(request.datePublished)}
          </span>
        </div>

        <div className="mb-4 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-600">
          {getReturnPreferenceLabel(request.returnTerms)}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <div>
            <span className="text-base font-semibold text-slate-900">
              {formatINR(request.amountReceived)}
            </span>
            <span className="ml-1 text-xs text-slate-500">
              of {formatINR(request.amountRequired)}
            </span>
          </div>
          <span className="text-xs font-semibold text-emerald-700">{progress}%</span>
        </div>

        <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="text-xs text-slate-500">
            {request.contributorCount}{' '}
            {request.contributorCount === 1 ? 'contributor' : 'contributors'}
          </span>
          <Link
            to={`/requests/${request.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800"
          >
            View Request
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
