import {
  Contribution,
  ReturnRecord,
  ReturnStatus,
  ReturnTerms,
  SupportRequest,
} from '../types';
import { formatINR } from './format';

export const DISCLOSURE_VERSION = 'v2.0-2026';

export function createDefaultReturnTerms(requestId: string): ReturnTerms {
  return {
    id: `terms-${requestId}`,
    requestId,
    preferenceType: 'NONE',
    additionalReturnType: 'NONE',
    additionalReturnValue: 0,
    returnMethod: 'ONE_TIME',
    termsVersion: 1,
    createdAt: new Date().toISOString(),
  };
}

export function calculateProposedReturn(
  actualAmountReceived: number,
  terms: ReturnTerms
): {
  principal: number;
  additional: number;
  total: number;
} {
  const principal = Math.max(0, Math.round(actualAmountReceived));
  if (terms.preferenceType === 'NONE' || principal === 0) {
    return { principal, additional: 0, total: 0 };
  }
  if (terms.preferenceType === 'ORIGINAL_AMOUNT') {
    return { principal, additional: 0, total: principal };
  }
  let additional = 0;
  if (terms.additionalReturnType === 'PERCENTAGE') {
    additional = Math.round((principal * Math.max(0, terms.additionalReturnValue)) / 100);
  } else if (terms.additionalReturnType === 'FIXED_AMOUNT') {
    additional = Math.max(0, Math.round(terms.additionalReturnValue));
  }
  return {
    principal,
    additional,
    total: principal + additional,
  };
}

export function calculateContributionAllocation(
  contributionAmount: number,
  terms: ReturnTerms,
  targetAmount: number = contributionAmount
): {
  allocatedPrincipal: number;
  allocatedAdditionalReturn: number;
  allocatedTotalProposedReturn: number;
} {
  const principal = Math.max(0, Math.round(contributionAmount));
  if (terms.preferenceType === 'NONE') {
    return {
      allocatedPrincipal: principal,
      allocatedAdditionalReturn: 0,
      allocatedTotalProposedReturn: 0,
    };
  }
  if (terms.preferenceType === 'ORIGINAL_AMOUNT') {
    return {
      allocatedPrincipal: principal,
      allocatedAdditionalReturn: 0,
      allocatedTotalProposedReturn: principal,
    };
  }

  let additional = 0;
  if (terms.additionalReturnType === 'PERCENTAGE') {
    additional = Math.round((principal * Math.max(0, terms.additionalReturnValue)) / 100);
  } else if (terms.additionalReturnType === 'FIXED_AMOUNT') {
    const base = Math.max(principal, targetAmount);
    additional =
      base > 0
        ? Math.round((Math.max(0, terms.additionalReturnValue) * principal) / base)
        : 0;
  }

  return {
    allocatedPrincipal: principal,
    allocatedAdditionalReturn: additional,
    allocatedTotalProposedReturn: principal + additional,
  };
}

/**
 * Reconciles proportional fixed-amount allocations across contributors so the
 * sum of individual allocations equals the total proposed return.
 */
export function getReconciledAllocations(
  contributions: Contribution[],
  fallbackTerms: ReturnTerms
): Map<string, { principal: number; additional: number; total: number }> {
  const result = new Map<string, { principal: number; additional: number; total: number }>();
  if (contributions.length === 0) return result;

  const totalReceived = contributions.reduce((s, c) => s + c.amount, 0);

  if (fallbackTerms.preferenceType === 'ORIGINAL_PLUS_ADDITIONAL' && fallbackTerms.additionalReturnType === 'FIXED_AMOUNT' && totalReceived > 0) {
    const totalAdditional = Math.max(0, Math.round(fallbackTerms.additionalReturnValue));
    let assigned = 0;
    const raw = contributions.map((c) => {
      const exact = (totalAdditional * c.amount) / totalReceived;
      const floored = Math.floor(exact);
      assigned += floored;
      return { id: c.id, amount: c.amount, floored, remainder: exact - floored };
    });

    let leftover = totalAdditional - assigned;
    const sorted = [...raw].sort((a, b) => b.remainder - a.remainder);
    for (let i = 0; i < sorted.length && leftover > 0; i++) {
      sorted[i].floored += 1;
      leftover -= 1;
    }

    raw.forEach((item) => {
      result.set(item.id, {
        principal: item.amount,
        additional: item.floored,
        total: item.amount + item.floored,
      });
    });
    return result;
  }

  contributions.forEach((c) => {
    const terms = c.acknowledgedTermsSnapshot ?? fallbackTerms;
    const alloc = calculateContributionAllocation(c.amount, terms, totalReceived);
    result.set(c.id, {
      principal: alloc.allocatedPrincipal,
      additional: alloc.allocatedAdditionalReturn,
      total: alloc.allocatedTotalProposedReturn,
    });
  });

  return result;
}

export function getReturnPreferenceLabel(terms: ReturnTerms): string {
  if (terms.preferenceType === 'NONE') {
    return 'No return promised';
  }
  if (terms.preferenceType === 'ORIGINAL_AMOUNT') {
    return 'Requester commits to returning original amount';
  }
  if (terms.additionalReturnType === 'PERCENTAGE') {
    return `Requester proposes original amount + ${terms.additionalReturnValue}%`;
  }
  return `Requester proposes original amount + ${formatINR(terms.additionalReturnValue)}`;
}

export function getRequestReturnStatus(
  request: SupportRequest,
  returnRecords: ReturnRecord[]
): ReturnStatus {
  if (request.returnTerms.preferenceType === 'NONE') {
    return 'Not started';
  }
  const records = returnRecords.filter((r) => r.requestId === request.id);
  if (records.some((r) => r.confirmationStatus === 'Disputed')) {
    return 'Disputed';
  }
  const totalProposed = calculateProposedReturn(
    request.amountReceived,
    request.returnTerms
  ).total;
  const totalReturned = records.reduce((s, r) => s + r.amount, 0);

  if (totalProposed > 0 && totalReturned >= totalProposed) {
    return 'Completed';
  }
  if (totalReturned > 0) {
    return 'Partially returned';
  }
  if (request.returnTerms.proposedCompletionDate) {
    const due = new Date(request.returnTerms.proposedCompletionDate);
    if (!Number.isNaN(due.getTime()) && due < new Date() && request.amountReceived > 0) {
      return 'Schedule missed';
    }
  }
  return 'Not started';
}
