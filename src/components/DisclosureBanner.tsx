import React from 'react';
import { Info } from 'lucide-react';

interface DisclosureBannerProps {
  compact?: boolean;
}

export const DisclosureBanner: React.FC<DisclosureBannerProps> = ({ compact = false }) => {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 ${
        compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-xs sm:text-sm'
      }`}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
      <p className="leading-relaxed">
        Prototype demonstration only. No real money is transferred through this application. Return information is user-reported and has not been independently verified.
      </p>
    </div>
  );
};
